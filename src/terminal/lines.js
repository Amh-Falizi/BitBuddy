// What buddies say in the terminal. Plain letters only, and at most 40 of them, so a line fits its bubble.
// Each personality has lines for: success, error, slow command, three wins in a row, commit,
// tests passing, tests failing, and coming back after a while.
const responses={
 Curious:[
  ['What comes next?','Ooh, how did that work?','It worked! But why?','What else can it do?','Interesting. Tell me more!','Can we try another one?','So that is what it does!','I took notes on that.','What happens if we do it again?','Neat! Where does this lead?'],
  ['What went wrong?','Ooh, a mystery!','What does that message mean?','A clue! Read it slowly.','Hm, what changed since last time?','Now I really want to know why.'],
  ['Worth the wait?','What was it doing in there?','I counted every second. Did you?','So much thinking! What did it find?'],
  ['Three wins! What next?','Is this a pattern?','How long can we keep this up?','What is your secret?'],
  ['Saved! What shall we build next?','What is in this one?','A new chapter! What happens next?','Future you will wonder about this.'],
  ['All green! What else works?','They pass! Did we test the odd cases?','Every single one? Let me see!','So the theory was right!'],
  ['Ooh, which test broke?','What did that test expect?','The tests found something!','Shall we follow the trail?'],
  ['You are back! What did you find?','Where did you go? Tell me!','I have so many questions!','What did I miss out there?']
 ],
 Sleepy:[
  ['Done. Nap time?','Mm. Nice.','That worked. Yawn.','Wake me for the big one.','Good. Five more minutes?','I saw that. With one eye.','Zzz... oh, it worked.','Smooth as a pillow.','Quiet and easy. My favorite.','One less thing before bed.'],
  ['Oops... I am awake!','Was that a bad dream?','Mm? Something fell over.','Let us sleep on it.','Ugh. Too early for errors.','It broke... softly.'],
  ['I had a whole nap.','Are we there yet? Zzz...','Finished? I was dreaming.','Best nap all day. Thank you.'],
  ['Three wins before bed!','On a roll. A slow, cozy roll.','So much winning. So sleepy.','We earned a lie-down.'],
  ['Committed. Pillow time?','Tucked in safely.','Saved. Now we can rest.','Good night, little commit.'],
  ['Tests pass. Sweet dreams.','All green. Like a soft meadow.','Nothing to lose sleep over.','They pass. I can close my eyes.'],
  ['Tests failed... five more minutes?','The tests woke me up.','Red is a very loud color.','Fix it, then nap. Deal?'],
  ['Oh! I was napping too.','Mm, you are back. Warm spot is taken.','Is it morning already?','I kept your seat warm. Zzz.']
 ],
 Chaotic:[
  ['BOOM! Nailed it!','AGAIN! AGAIN!','I pressed nothing. I swear.','Ha! It had no choice!','More power!','That one tickled!','Do a bigger one!','We are unstoppable!','Zoom! Next!','I licked it. It is ours now.'],
  ['Plot twist! Try again.','It exploded! Beautiful!','Oops! Was that load-bearing?','Kick it! Gently! No, harder!','Error? I call it a surprise!','Blame the gremlins. I know them.'],
  ['That took forever!','I ran nine laps around the cursor!','I almost started chewing cables!','FINALLY! My legs fell asleep!'],
  ['Triple combo!','Do not stop! DO NOT STOP!','The keyboard is on fire!','Somebody stop us! Or do not!'],
  ['COMMITTED! No take-backs!','Into the history books! Wheee!','Ship it! Ship everything!','Sealed with glitter!'],
  ['ALL GREEN! Party time!','Green! Green! GREEN!','The tests fear us now!','Zero failures! Confetti cannon!'],
  ['Tests went KABOOM!','Red alert! I love red alerts!','The tests are fighting back!','Something is on fire! Not me!'],
  ['You are back! Chaos resumes!','I touched nothing! Mostly!','I was alone for AGES! Look at me!','Quick, act normal! Oh, it is you!']
 ],
 Grumpy:[
  ['Fine. That worked.','Hmph. Acceptable.','Do not get used to it.','I have seen worse.','It worked. Whatever.','Yes, yes. Very clever.','You want a medal?','Not bad. Do not quote me.','Okay. That was decent.','I expected an error.'],
  ['Called it.','I told you so. Quietly.','Of course it did that.','Read the message. It is right there.','Well, that is typical.','Computers. Hmph.'],
  ['Finally.','I grew a beard.','That was a long time to say nothing.','My patience has limits, you know.'],
  ['Three in a row. Decent.','Show-off.','Fine. I am slightly impressed.','Luck. Probably.'],
  ['Committed. About time.','I hope that message makes sense.','Good. Now it is official.','No undoing my opinion of it.'],
  ['Tests pass. Suspicious.','All green? Check again.','Fine. The tests like you.','Hmph. I had a speech ready.'],
  ['Tests failed. Naturally.','The tests agree with me.','Red. My favorite color.','Go on. Fix it. I will wait.'],
  ['Oh. You again.','It was peaceful here.','You are late. Not that I counted.','Hmph. I did not miss you. Much.']
 ],
 Affectionate:[
  ['Proud of you <3','You make it look easy!','That was lovely.','Look at you go!','I knew you could!','High five! Soft one.','You are doing great.','Another good one, friend.','I like working with you.','Yay, us! <3'],
  ['We can fix this <3','It happens to everyone.','Deep breath. I am right here.','You have solved harder ones.','That one was not your fault <3','One small step at a time.'],
  ['You were so patient!','Thanks for waiting with me.','Good things take time <3','Did you stretch? Drink some water!'],
  ['Three cheers for you!','You are glowing today!','I am your biggest fan!','So many wins! Hug? <3'],
  ['Lovely commit! <3','You made something! I saw it!','Saved with love.','That one goes on the fridge.'],
  ['All passing! So proud <3','Your care really shows.','Every one! Happy dance!','You did that. You!'],
  ['We will fix those tests <3','A red test is just asking for help.','No worries. We do it together.','Still proud of you.'],
  ['I missed you! <3','You came back! Best moment today!','Welcome home, friend.','I saved you a hug.']
 ]
}
// Every species adds three lines for a success and one for an error.
const speciesLines={
 Cat:[['I sat on it. It works now.','Purr. Keep going.','I permit this.'],['I did not knock that over.']],
 Bunny:[['Hop! Next one!','That deserves a carrot.','Ears up! It worked!'],['Thump thump! Danger!']],
 Frog:[['Ribbit. Clean landing.','Leapt right over that one.','Fly caught. Bug too.'],['Croak. Wrong lily pad.']],
 Bear:[['Bear-y good.','That was sweeter than honey.','Big paws up!'],['Grr. Poked the wrong hive.']],
 Ghost:[['Boo! It worked!','That was scary good.','I passed right through it.'],['It died? Welcome to the club.']],
 Penguin:[['Smooth slide!','Cool. Ice cool.','Waddle on!'],['Slipped on the ice there.']],
 Dragon:[['One more for the hoard!','Mighty fine. Tiny roar!','Fire it up!'],['Sorry, I sneezed on it.']],
 Slime:[['Blorp! That stuck.','Squish. Done.','I absorbed it nicely.'],['Splat. We bounce back.']],
 Robot:[['Beep. Success logged.','Task complete. Joy at 100%.','Bzzt! Optimal!'],['Does not compute. Yet.']],
 Mushroom:[['You are a fun guy too.','This is growing on me.','Cap off to you!'],['Hm. Something rotten in here.']],
 Octopus:[['High eight!','I had eight arms ready.','That went swimmingly.'],['Too many tentacles in the code.']],
 Bat:[['Echo says: nice!','Hanging in there nicely.','Night shift going well.'],['Eek! Flew into a wall.']],
 'Coffee Cup':[['Refill?','Fresh and hot!','That went down smooth.'],['Spilled a bit. Grab a napkin.']],
 Fox:[['Sly move!','Clever. Very fox of you.','Outfoxed it!'],['Hm. Something is outsmarting us.']],
 Dog:[['Good human! Good!','Tail wag! Again!','Fetched it! Throw another!'],['I did not chew that. Promise.']],
 Axolotl:[['Smiling. As always.','Gills up!','Happy wiggle!'],['No worries. Things grow back.']],
 Cactus:[['Sharp work!','Stuck the landing.','No water needed. Keep going!'],['Ouch. Prickly one.']],
 Jellyfish:[['Going with the flow.','Glowing about that one.','Drift on. All good.'],['That one stung a little.']],
 'Rubber Duck':[['Quack. You explained it well.','Squeak of approval!','I just listened. You did it.'],['Tell me about it, line by line.']],
 Owl:[['Hoo did that? You did!','Wise choice.','My head is turning!'],['Hoo wrote this? Oh. Us.']],
 Turtle:[['Slow and steady works.','No rush. It worked.','Shell yeah!'],['Hiding in my shell a moment.']],
 Unicorn:[['Sparkles! It worked!','Pure magic.','One of a kind, like you!'],['The magic missed. Try again.']],
 Pumpkin:[['Gourd job!','Lit from within!','That was a treat.'],['A trick! Not a treat.']],
 'Boba Tea':[['Tea-rrific!','Sip, sip, hooray!','Popping good!'],['A pearl got stuck in the straw.']],
 Capybara:[['All is calm.','Nice. Join me in the bath.','Unbothered. Successful.'],['It is okay. Sit here a while.']],
 Phoenix:[['Rising again!','Hot streak!','That lit up nicely.'],['From the ashes, we try again.']],
 'Retro Computer':[['READY.','Beep boop. It loads!','No disk swap needed!'],['Syntax error? I invented those.']],
 Astronaut:[['One small step!','All systems go!','Smooth orbit, captain.'],['Houston, we have a problem.']],
 Sunflower:[['Sunny work!','Growing taller already.','Turning toward the light!'],['A little rain. It helps us grow.']],
 Sushi:[['That is how we roll.','Fresh!','On a roll!'],['Too much wasabi in that one.']]
}
// Lists of lines, starting with the one for a new session and then one for each reaction.
function voiceLines(){
 const own=speciesLines[parts[0][state[0]]]||[]
 return [['Ready!'],...responses[personality.value].map((lines,i)=>lines.concat(own[i]||[]))]
}
