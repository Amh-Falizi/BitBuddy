"""Runs exported buddies in real Bash or Zsh sessions, each in its own temporary home folder.

    node tests/export.js /tmp/buddies
    python3 tests/shell.py /tmp/buddies /bin/bash
"""
import codecs, fcntl, glob, json, os, pty, re, select, shutil, signal, struct, subprocess, sys, tempfile, termios, threading, time, traceback

BUDDIES, SHELL = os.path.abspath(sys.argv[1]), sys.argv[2]
ZSH = os.path.basename(SHELL).startswith('zsh')
ID = '11111111-2222-3333-4444-555555555555'
LINES = json.load(open(BUDDIES + '/lines.json'))
START, WIN, ERROR, SLOW, STREAK, COMMIT, PASS, FAIL, BACK = range(9)
PROMPT = 'PROMPT> '


class Screen:
    """A pretend terminal screen. It remembers what scrolled off the top, and whether anything wrapped."""

    def __init__(self, rows, columns):
        self.rows, self.columns, self.row, self.column, self.wrapped = rows, columns, 0, 0, False
        self.grid, self.gone = [self.blank() for _ in range(rows)], []

    def blank(self):
        return [' '] * self.columns

    def down(self):
        self.row += 1
        if self.row == self.rows:
            self.gone.append(self.grid.pop(0))
            self.grid.append(self.blank())
            self.row -= 1

    def show(self, output):
        for match in re.finditer(r'\x1b\[([0-9;?]*)([A-Za-z])|\x1b\][^\x07]*\x07|\x1b([^\[\]])|([^\x1b])', output):
            number, code, escape, letter = match.groups()
            count = int(number) if number and number.isdigit() else 1
            rest = range(self.row + 1, self.rows)
            if letter == '\r': self.column = 0
            elif letter == '\n': self.down()
            elif letter == '\b': self.column = max(0, self.column - 1)
            elif letter and ord(letter) >= 32:
                if self.column >= self.columns:
                    # Zsh fills a line on purpose before each prompt, using spaces.
                    self.wrapped = self.wrapped or letter != ' '
                    self.column = 0
                    self.down()
                self.grid[self.row][self.column] = letter
                self.column += 1
            elif escape == 'M' and self.row: self.row -= 1
            elif escape == 'M':
                self.grid.pop()
                self.grid.insert(0, self.blank())
            elif code == 'A': self.row = max(0, self.row - count)
            elif code == 'B': self.row = min(self.rows - 1, self.row + count)
            elif code == 'C': self.column = min(self.columns - 1, self.column + count)
            elif code == 'D': self.column = max(0, self.column - count)
            elif code == 'G': self.column = count - 1
            elif code == 'H': self.row = self.column = 0
            elif code == 'J' and number in ('2', '3'): self.grid = [self.blank() for _ in range(self.rows)]
            elif code in ('J', 'K'):
                self.grid[self.row][self.column:] = [' '] * (self.columns - self.column)
                if code == 'J':
                    for row in rest: self.grid[row] = self.blank()
            elif code == 'M':
                for _ in range(min(count, self.rows - self.row)):
                    self.grid.pop(self.row)
                    self.grid.append(self.blank())

    def lines(self, everything=False):
        return [''.join(row).rstrip() for row in (self.gone if everything else []) + self.grid]


def screen(output, rows, columns):
    """Draws terminal output on a grid. Returns its lines and whether anything wrapped."""
    drawn = Screen(rows, columns)
    drawn.show(output)
    return drawn.lines(), drawn.wrapped


def plain(output):
    return re.sub(r'\x1b(\[[0-9;?]*[ -/]*[@-~]|[=>]|\][^\x07]*\x07)', '', output).replace('\r', '')


class Home:
    """A throwaway home folder with a buddy and pretend git and pytest commands."""
    made = []

    def __init__(self, buddy='cat'):
        self.path = os.path.realpath(tempfile.mkdtemp(prefix='bitbuddy-test-'))
        Home.made.append(self.path)
        shutil.copy(f'{BUDDIES}/{buddy}.sh', self.path + '/buddy.sh')
        os.mkdir(self.path + '/bin')
        for name in ('git', 'pytest'):
            with open(f'{self.path}/bin/{name}', 'w') as file: file.write('#!/bin/sh\nexit ${FAKE:-0}\n')
            os.chmod(f'{self.path}/bin/{name}', 0o755)
        self.progress = f'{self.path}/.bitbuddy/{ID}.txt'

    def steps(self):
        return int(open(self.progress).read().split(':')[3])


class Window:
    """One interactive shell in a pretend terminal."""
    opened = []

    def __init__(self, home, load=True, startup=False, rows=50, columns=120, before=(), **extra):
        self.home, self.rows, self.columns = home, rows, columns
        environment = {
            'HOME': home.path, 'PATH': home.path + '/bin:' + os.environ['PATH'], 'TERM': 'xterm-256color', 'COLORTERM': 'truecolor',
            'LANG': 'en_US.UTF-8' if sys.platform == 'darwin' else 'C.UTF-8', 'BASH_SILENCE_DEPRECATION_WARNING': '1',
            # Ubuntu's own Zsh setup may stop to ask a question while it prepares completions.
            'skip_global_compinit': '1', **extra}
        # New Mac windows are login shells, so Bash reads .bash_profile there.
        login = ['-l'] if startup and sys.platform == 'darwin' else []
        quiet = [] if startup else ['-f'] if ZSH else ['--norc', '--noprofile']
        self.pid, self.fd = pty.fork()
        if self.pid == 0:
            fcntl.ioctl(0, termios.TIOCSWINSZ, struct.pack('HHHH', rows, columns, 0, 0))
            os.chdir(home.path)
            os.execve(SHELL, [SHELL, *quiet, *login, '-i'], environment)
        Window.opened.append(self)
        self.decoder = codecs.getincrementaldecoder('utf8')('replace')
        self.read(prompt=r'[%$#] ?$')
        self.run("PS1='PROMPT> '")
        for command in before: self.run(command)
        if load: self.greeting = self.run('source buddy.sh')

    def read(self, prompt=re.escape(PROMPT) + '$', quiet=.2, limit=30):
        """Reads until the shell shows its prompt and falls silent."""
        output, end, last = '', time.time() + limit, time.time()
        while time.time() < end:
            ready, _, _ = select.select([self.fd], [], [], .05)
            if ready:
                try: data = os.read(self.fd, 65536)
                except OSError: break
                if not data: break
                output += self.decoder.decode(data)
                last = time.time()
            elif time.time() - last > quiet and re.search(prompt, plain(output[-400:])): break
        else:
            raise AssertionError('no prompt came back after: ' + repr(output[-300:]))
        return output

    def type(self, text):
        os.write(self.fd, text.encode())

    def run(self, command):
        self.type(command + '\r')
        return self.read()

    def see(self, command):
        """Runs a command. Returns what the buddy said, or '' if it stayed quiet."""
        output = self.run(command)
        lines, wrapped = screen(output, self.rows, self.columns)
        text = '\n'.join(lines)
        assert not wrapped, 'the buddy wrapped:\n' + text
        assert 'Lv.' in text, 'the buddy is missing after ' + command + ':\n' + text
        assert not re.search('\ufffd', text), 'broken characters:\n' + text
        if '│' in text:
            for edge in (r'╭─+╮', r'╰─+╯'): assert re.search(edge, text), 'the bubble is broken:\n' + text
        bubble = [line[line.index('│') + 1:line.rindex('├' if '├' in line else '│')].strip() for line in lines if '│' in line]
        return ' '.join(bubble)

    def close(self):
        if self not in Window.opened: return
        Window.opened.remove(self)
        try:
            os.kill(self.pid, signal.SIGKILL)
            os.close(self.fd)
            os.waitpid(self.pid, 0)
        except OSError: pass


def line(text):
    return re.sub(r' ?Achievements?:.*', '', text)


def scripts_parse():
    for file in sorted(glob.glob(BUDDIES + '/*.sh')):
        result = subprocess.run([SHELL, '-n', file], capture_output=True, text=True)
        assert result.returncode == 0 and not result.stderr, file + ': ' + result.stderr


def steps(output):
    """Each step of a move goes back up to the top of the buddy and draws it again."""
    return [step for step in re.split(r'\x1b\[\d+A', output)[1:] if re.search('[▀▄█]', step)]


def every_buddy_draws():
    for file in sorted(glob.glob(BUDDIES + '/all-*.sh')):
        window = Window(Home(os.path.basename(file)[:-3]))
        assert window.see('false'), file + ' said nothing about an error'
        for command in ('false', 'true'):
            # A busy computer may skip steps to keep up, so it gets a few tries.
            for _ in range(4):
                output = window.run(command)
                drawn = steps(output)
                if len(drawn) >= 4: break
            assert len(drawn) >= 4, f'{file} drew {len(drawn)} steps after {command}'
            assert len(set(drawn)) > 1, f'{file} stood still after {command}'
            assert re.search('[▀▄█]', '\n'.join(screen(output, 50, 120)[0])), file + ' left no buddy on screen'
        window.close()


def reactions():
    window = Window(Home())
    for kind, command in [(ERROR, 'false'), (COMMIT, 'git commit -m "a b"'), (FAIL, 'FAKE=1 pytest'), (PASS, 'pytest'), (SLOW, 'sleep 5')]:
        last = None
        for _ in range(1 if kind == SLOW else 4):
            said = line(window.see(command))
            assert said in LINES[kind], f'{command}: {said!r}'
            assert said != last, f'{command}: said {said!r} twice in a row'
            last = said


def quiet_successes():
    window = Window(Home())
    window.run('false')
    spoken = []
    for count in range(1, 46):
        said = line(window.see('true'))
        if count % 3 == 0: assert said in LINES[STREAK], repr(said)
        else:
            assert said == '' or said in LINES[WIN], repr(said)
            spoken.append(said)
        assert line(window.see('')) == said, 'pressing Enter changed the line'
    assert spoken[0], 'the first success should get a line'
    assert 3 <= sum(map(bool, spoken)) <= 22, f'spoke {sum(map(bool, spoken))} times in {len(spoken)}'


def quiet_successes_do_not_wait():
    window = Window(Home())
    quiet = 0
    for _ in range(12):
        output = window.run('true')
        if '│' in plain(output): assert len(steps(output)) > 1, 'a buddy with a line stood still'
        else:
            quiet += 1
            assert len(steps(output)) == 1, 'the prompt waited for a quiet buddy'
    assert quiet, 'every success got a line'


def hidden_commands():
    home = Home()
    window = Window(home, before=['setopt HIST_IGNORE_SPACE HIST_IGNORE_DUPS' if ZSH else 'HISTCONTROL=ignoreboth'])
    for command in ('git commit -m "a b"', 'git commit -m "a b"', ' ls', ' echo b'): window.run(command)
    for command in ('pytest', 'pytest', ' true'): window.run(command)
    counts = open(home.progress[:-4] + '.counts.txt').read().split(':')
    # Before version 4.4, Bash cannot tell that a repeat ran when the history leaves it out.
    old = not ZSH and subprocess.run([SHELL, '-c', '((BASH_VERSINFO[0] * 100 + BASH_VERSINFO[1] < 404))']).returncode == 0
    assert counts[4:6] == (['1', '1'] if old else ['2', '2']), counts
    window.run('FAKE=1 pytest')
    if not old: assert line(window.see(' false')) in LINES[ERROR], 'a hidden error was taken for a failed test'


def leaves_the_shell_alone():
    window = Window(Home(), before=['set -o noclobber', "alias mv='mv -i' rm='rm -i' cp='cp -i' sleep='echo no' date='echo no'", 'set -u'])
    window.run('true')
    window.run('(exit 7)')
    assert 'rc=7' in plain(window.run('echo rc=$?')), 'the exit status changed'
    for command in ('true', 'false', 'true'):
        output = plain(window.run(command))
        assert 'unbound' not in output and 'not set' not in output, output
    assert 'KEPT' in plain(window.run('echo a > file; echo b > file || echo KE""PT')), 'noclobber was switched off'
    window.run('set +u')
    window.run('buddy stop')
    left = plain(window.run("typeset -f | grep -ic buddy; set | grep -c '^_*BITBUDDY'; echo DONE")).split('\n')
    assert left[left.index('DONE') - 2:left.index('DONE')] == ['0', '0'], left


def one_buddy_on_screen():
    # The old buddy goes when a command is entered. Everything that was typed and printed stays.
    long = 'x' * 150
    typical = [('echo one', ['PROMPT> echo one', 'one']), ('seq 3', ['PROMPT> seq 3', '1', '2', '3']), ('', ['PROMPT>']), ('false', ['PROMPT> false']),
               (f'echo {long}', [('PROMPT> echo ' + long)[:100], ('PROMPT> echo ' + long)[100:], long[:100], long[100:]]),
               ('buddy pet', ['PROMPT> buddy pet']), ('echo last', ['PROMPT> echo last', 'last'])]

    def check(cases, kept=1, before=(), rows=24):
        window = Window(Home(), load=False, rows=rows, columns=100, before=before)
        drawn = Screen(rows, 100)
        window.run('clear')
        drawn.show(window.run('source buddy.sh'))
        expected = []
        for command, lines in cases:
            if command == '\f': expected = []
            window.type(command if command == '\f' else command + '\r')
            # The question for the rest of a longer command has no name of its own in Bash.
            drawn.show(window.read(prompt=r'> ?$'))
            expected += lines
        # An old Bash has nothing that runs when a command is entered, so there the buddies stay.
        old = 'yes' not in window.run('echo "${BITBUDDY_PS0:+ye""s}"') and not ZSH
        window.close()
        if old: return
        lines = drawn.lines(everything=True)
        text = '\n'.join(lines)
        art = [line for line in lines if re.search('[▀▄█]', line)]
        words = [line for line in lines if line and not re.search('[▀▄█│╭╰]|Lv\\.|^source|^BitBuddy is|see everything', line)]
        assert text.count('Lv.') == kept, f'{text.count("Lv.")} buddies:\n{text}'
        assert len(art) <= 8 * kept, 'part of an old buddy was left:\n' + text
        assert words[-len(expected) - 1:-1] == expected, f'expected {expected}:\n{text}'

    check(typical)
    check(typical, rows=40)
    more = 'for>' if ZSH else '>'
    check([('for i in 1 2', ['PROMPT> for i in 1 2']), ('do echo $i', [more + ' do echo $i']), ('done', [more + ' done', '1', '2']), ('echo last', ['PROMPT> echo last', 'last'])])
    # Ctrl+L clears the window, and the command typed after it must stay.
    check([('echo one', []), ('\f', []), ('echo two', ['PROMPT> echo two', 'two']), ('echo last', ['PROMPT> echo last', 'last'])])
    # After a typing mistake the message may be anywhere, so that buddy stays.
    check([('echo )', []), ('echo last', ['PROMPT> echo last', 'last'])], kept=2)
    # Two-line prompts, colors in them, and other prompt hooks that print something.
    color = "PS1=$'%{\\e[31m%}top%f\\nPROMPT> '" if ZSH else "PS1='\\[\\e[31m\\]top\\[\\e[0m\\]\\nPROMPT> '"
    check([('echo one', ['top', 'PROMPT> echo one', 'one']), ('echo last', ['top', 'PROMPT> echo last', 'last', 'top'])], before=[color])
    hook = 'mine() { echo MINE; }; precmd_functions=(mine)' if ZSH else "PROMPT_COMMAND='echo MINE'"
    check([('echo one', ['MINE', 'PROMPT> echo one', 'one']), ('', ['MINE', 'PROMPT>']), ('echo last', ['MINE', 'PROMPT> echo last', 'last', 'MINE'])], before=[hook])


def windows_survive_set_e():
    # After set -e, Bash closes the window when a command fails. The buddy itself must never cause that.
    if ZSH: setup = ['precmd() { print -r -- "MINE=$?" }']
    else: setup = ["mine() { echo MINE=$?; }; PROMPT_COMMAND='mine'"]
    window = Window(Home(), before=setup)
    # Zsh runs this one after the buddy.
    if ZSH: window.run('later() { print -r -- "LATER=$?" }; precmd_functions+=(later)')
    window.run('set -e')
    for command in ('true', 'git commit -m x', 'pytest', 'buddy pet', 'buddy', 'true'): window.see(command)
    assert 'BB9:' in plain(window.run('buddy progress')), 'no progress code'
    # This ends with 1, but the shell does not count it as a failure.
    output = plain(window.run('! true'))
    assert 'MINE=1' in output and (not ZSH or 'LATER=1' in output), 'another prompt hook lost the exit code'
    assert 'rc=1' in plain(window.run('! true; echo rc=$?'))
    window.see('true')
    window.run('buddy stop')
    assert 'alive' in plain(window.run('echo al""ive')), 'the window closed'


def no_job_messages():
    # On a Mac, starting a program sometimes fails to give it its own process group, and Bash prints
    # an error over the buddy. A small library makes that happen every time. It needs Linux and a C compiler.
    if ZSH or sys.platform != 'linux' or not shutil.which('cc'): return
    home = Home()
    with open(home.path + '/fail.c', 'w') as file:
        file.write('#include <errno.h>\n#include <unistd.h>\n#include <sys/syscall.h>\n'
                   'int setpgid(pid_t id, pid_t group) { if (id == getpid()) { errno = EPERM; return -1; }'
                   ' return syscall(SYS_setpgid, id, group); }\n')
    subprocess.run(['cc', '-shared', '-fPIC', '-o', home.path + '/fail.so', home.path + '/fail.c'], check=True)
    window = Window(home, load=False, LD_PRELOAD=home.path + '/fail.so')
    assert 'child setpgid' in window.run('/bin/true'), 'the failure did not happen'
    for command in ('source buddy.sh', 'false', 'true', 'buddy pet', 'buddy progress', 'buddy install', 'buddy uninstall', 'true'):
        # A newer Bash starts one program itself to remove the old buddy, and nothing can hide an error
        # from that. It would come before the removal, so not over a buddy.
        output = plain(window.run(command).split('\x1bM')[-1])
        assert 'setpgid' not in output, f'an error was printed after {command}:\n{output}'


def names_are_only_text():
    home = Home('name')
    window = Window(home)
    output = plain(window.run('false'))
    assert '''$(touch BAD)`'"\\;&''' in output, output
    assert not os.path.exists(home.path + '/BAD'), 'the name ran as a command'


def care_and_progress():
    window = Window(Home())
    assert window.see('buddy feed') == 'Yum! +8 XP'
    assert window.see('buddy pet') == 'More of that, please! <3 +5 XP'
    assert window.see('buddy play') == 'Again, again! +15 XP'
    code = re.search(r'BB9:\S+', plain(window.run('buddy progress')))[0].split(':')
    assert code[1] == ID and len(code) == 16, code
    assert code[3:5] == ['3', '28'] and code[9:12] == ['1', '1', '1'], code


def windows_share_progress():
    for _ in range(3):
        home = Home()
        windows = [Window(home) for _ in range(4)]
        def work(window):
            for _ in range(25): window.run('true')
        threads = [threading.Thread(target=work, args=(window,)) for window in windows]
        for thread in threads: thread.start()
        for thread in threads: thread.join()
        # Windows that had to wait for the lock save the rest at their next prompt.
        for _ in range(2):
            for window in windows: window.run('')
        assert home.steps() == 100, f'counted {home.steps()} of 100 commands'
        for window in windows: window.close()


def leftover_locks():
    for make in (lambda path: open(path, 'w').close(), os.mkdir):
        home = Home()
        window = Window(home)
        window.run('true')
        steps, lock = home.steps(), home.progress + '.lock'
        assert not os.path.exists(lock), 'the lock was left behind'
        make(lock)
        assert 'not saved yet' in plain(window.run('true')) and home.steps() == steps
        os.utime(lock, (1, 1))
        window.run('true')
        assert home.steps() == steps + 2 and not os.path.exists(lock), 'an old lock was not cleared'


def damaged_progress():
    home = Home()
    window = Window(home)
    window.run('true')
    with open(home.progress, 'w') as file: file.write('BB8:garbage')
    window.see('true')
    assert home.steps() == 2 and open(home.progress + '.damaged').read() == 'BB8:garbage'


def small_and_plain_terminals():
    for options in ({'columns': 30}, {'rows': 6}, {'TERM': 'dumb'}):
        output = Window(Home(), **options).run('false')
        assert 'Mochi > ' in plain(output), output
        assert not re.search(r'\x1b\[\d+A', output), 'the full drawing was used'
    output = Window(Home(), COLORTERM='', TERM_PROGRAM='').run('false')
    assert '38;5;' in output and '38;2;' not in output, 'expected 256 colors'
    Window(Home('ascii')).see('false')


def install_and_uninstall():
    name = '.zshrc' if ZSH else '.bash_profile' if sys.platform == 'darwin' else '.bashrc'
    for text in (None, b'', b'export A=1', '# hi\nexport B="é"\n\n'.encode()):
        home = Home()
        startup = f'{home.path}/{name}'
        if text is not None:
            with open(startup, 'wb') as file: file.write(text)
        window = Window(home)
        assert 'Installed.' in window.see('buddy install')
        assert 'Updated.' in window.see('buddy install'), 'installed twice'
        assert open(startup, 'rb').read().count(b'>>> BitBuddy >>>') == 1
        fresh = Window(home, load=False, startup=True)
        assert line(fresh.see('false')) in LINES[ERROR], 'a new window has no buddy'
        assert 'Uninstalled.' in fresh.see('buddy uninstall')
        left = open(startup, 'rb').read() if os.path.exists(startup) else None
        assert left == text or not text and left is None, f'{name} was {text!r} and is now {left!r}'
        assert not os.path.exists(home.path + '/.bitbuddy/BitBuddy.sh')
        # The README's way to delete the progress as well, from a new window.
        # Zsh greets people without a startup file with a menu, so leave an empty one.
        open(startup, 'ab').close()
        after = plain(Window(home, load=False, startup=True).run('rm -r ~/.bitbuddy; echo "left=$?"'))
        assert 'left=0' in after and 'Lv.' not in after, after
        assert not os.path.exists(home.path + '/.bitbuddy')


def other_prompt_hooks():
    if ZSH: setup = ['precmd() { print -r -- "MINE=$?" }']
    else: setup = ["mine() { echo MINE=$?; }; PROMPT_COMMAND='mine'"]
    window = Window(Home(), before=setup)
    assert 'MINE=4' in plain(window.run('(exit 4)'))
    window.run('buddy stop')
    assert 'MINE=5' in plain(window.run('(exit 5)')), 'stopping broke another prompt hook'


tests = [scripts_parse, every_buddy_draws, reactions, quiet_successes, quiet_successes_do_not_wait, hidden_commands, leaves_the_shell_alone, one_buddy_on_screen, windows_survive_set_e, no_job_messages, names_are_only_text, care_and_progress,
         windows_share_progress, leftover_locks, damaged_progress, small_and_plain_terminals, install_and_uninstall, other_prompt_hooks]
if sys.argv[3:]: tests = [test for test in tests if test.__name__ in sys.argv[3:]]
print(SHELL, subprocess.run([SHELL, '--version'], capture_output=True, text=True).stdout.split('\n')[0], flush=True)
failed = 0
for test in tests:
    began = time.time()
    try:
        test()
        print(f'ok    {test.__name__} ({time.time() - began:.1f}s)', flush=True)
    except Exception:
        failed += 1
        print(f'FAIL  {test.__name__}\n{traceback.format_exc()}', flush=True)
    for window in list(Window.opened): window.close()
    while Home.made: shutil.rmtree(Home.made.pop(), ignore_errors=True)
print(f'{len(tests) - failed} passed, {failed} failed')
sys.exit(1 if failed else 0)
