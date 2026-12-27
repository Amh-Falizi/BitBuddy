# Security

BitBuddy exports scripts that people run in their own terminals, so security reports are taken seriously.

## Reporting a problem

Please don't open a public issue. Use [**Report a vulnerability**](https://github.com/Amh-Falizi/BitBuddy/security/advisories/new) on GitHub instead. Only you and the maintainer can see it.

Say what happens, how to repeat it, and which shell and system you use. An exported script or buddy file that shows the problem helps a lot. BitBuddy is a hobby project, so an answer may take a few days.

Examples worth reporting:

- A buddy's name, lines or shared file that can run commands
- An exported script that changes files it shouldn't
- Installing or uninstalling that damages a shell profile

## Which version is supported

Only the latest one, on the [website](https://amh-falizi.github.io/BitBuddy/) and the `main` branch. Exported scripts don't update themselves, so after a fix you need to export your buddy again.

## Before you run a buddy from someone else

An exported buddy is a script, and anyone can change a script before passing it on. Only run ones from people you trust. A **buddy file** is safer: import it on the website and export the script yourself.

BitBuddy's own scripts don't connect to the internet. They keep progress in a `.bitbuddy` folder in your home folder, and only change your shell profile if you run the install command.
