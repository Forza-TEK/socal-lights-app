import json
S = [
("Welcome", """Welcome, and thank you for being here.
You do not have to do anything right now.
The day is closing, and you can let it close.
Tonight we will rest beside a quiet garden in the snow.
You can listen closely, or only now and then.
Either way is perfectly fine.
If you drift off early, that is welcome too.
Nothing here needs to be remembered.
Nothing here needs to be done well.
Find a position that feels kind to your body.
Lie on your back, or curl on your side.
Let the pillow take the full weight of your head.
Pull the blanket to wherever feels right.
If your eyes are still open, let them soften.
When you are ready, let them close.
Somewhere outside, the first flakes are beginning to fall."""),
("Settling In", """Take a slow breath in through your nose.
And let it go, long and easy.
Again, breathe in gently.
And breathe out, a little slower this time.
There is no need to force anything.
Let the breath be the size it wants to be.
Breathe in, and feel your ribs widen.
Breathe out, and feel them settle.
With each breath out, the bed holds you a little more.
You can let the mattress do the work now.
Your muscles do not need to hold you up.
Breathe in the calm of a winter evening.
Breathe out the hurry of the day.
Breathe in, soft and quiet.
Breathe out, and let your shoulders drop.
If a thought comes by, let it pass like a single flake.
You do not have to catch it.
It will land somewhere and rest on its own.
Come back to the breath, gently.
In, like a quiet tide of air.
And out, warm and slow."""),
("Relaxing The Body", """Now bring your attention to your forehead.
Let it become smooth and wide.
Let the space between your brows open.
Your eyes can rest heavily in their places.
There is nothing they need to look at.
Let your cheeks grow soft.
Unclench your jaw, just a little.
Let your tongue rest loosely in your mouth.
Feel your whole face become quiet.
Now soften the back of your neck.
Let it lengthen against the pillow.
Let your shoulders sink down and away from your ears.
The weight they carried today can slide off now.
Feel that softness move into your upper arms.
Down past your elbows.
Into your forearms and your wrists.
Let your hands open, if they want to.
Each finger can rest, one by one.
Now bring your attention to your chest.
Let it rise and fall without your help.
Your heart can beat at its own easy pace.
Let your stomach be soft.
No need to hold anything in.
Feel your back spread wide and heavy.
Let your lower back release into the bed.
Let your hips settle and grow still.
Feel the warmth move into your legs.
Your thighs are heavy and at ease.
Your knees are loose.
Your calves can rest.
Your ankles, your heels, the soles of your feet.
Let every toe be completely still.
From the crown of your head to your feet, you are resting."""),
("The Garden Gate", """Now imagine a small wooden gate.
It stands in an old stone wall.
The evening around it is blue and hushed.
Snow is falling slowly, with no wind at all.
You are wrapped in a thick, warm coat.
Your hands are warm in soft wool gloves.
Your feet are warm inside sturdy boots.
The cold only touches your cheeks, gently.
You rest your hand on the latch.
It lifts with a quiet click.
The gate swings open without a sound.
Before you lies a walled garden under snow.
No one is waiting for you here.
No one needs anything from you.
You step through, and the gate closes behind you.
Out there stays the noise of the day.
In here, there is only snowfall.
Breathe in the clean winter air.
And breathe out, watching it drift like mist."""),
("The Snowy Path", """A narrow path leads between low hedges.
The hedges wear soft white caps.
Your boots press into the fresh snow.
Each step makes a small, muffled sound.
There is no reason to walk quickly.
One slow step.
Then another slow step.
With every step, you feel a little lighter.
Perhaps something from today is still on your mind.
You can set it down beside the path.
The snow will cover it for the night.
It will not be lost.
It simply does not need you until morning.
Take another step.
Perhaps there is a worry about tomorrow.
Set that down too, beside the hedge.
Watch the flakes settle over it, one at a time.
Soon it is only a soft white shape.
You walk on, unhurried.
Your footprints follow you, then slowly fill again."""),
("The Lantern", """Ahead, you see a lantern on an iron post.
It glows a warm honey color.
Flakes turn gold as they pass through its light.
You stop and watch them for a while.
Each one takes its own slow way down.
Some spin a little.
Some float almost sideways.
None of them are in a hurry.
You can be like that tonight.
You do not have to fall asleep quickly.
You can simply float toward it.
Let your eyes follow one bright flake.
Down, past the glass of the lantern.
Down, past the dark green of a holly leaf.
Down, until it rests with all the others.
Follow another one.
Down, and down, and still.
With each one, your mind grows quieter.
The light is steady, and so are you."""),
("The Little Summer House", """Beyond the lantern stands a little summer house.
It has a round roof heaped with snow.
A warm light waits inside.
You brush the snow from your shoulders at the door.
Inside, the air is dry and comfortable.
A small stove ticks softly in the corner.
There is a deep chair piled with blankets.
You take off your boots and gloves.
You sink down into the chair.
The blankets fold around you.
Your feet rest near the gentle warmth.
A wide window looks out over the garden.
From here you can watch without doing anything.
The stone bench is turning white.
The bare apple tree holds snow along each branch.
The pond lies still and silver.
The path you walked is nearly smooth again.
The lantern shines like a small, patient moon.
Feel how safe and warm this moment is.
Outside is winter, and inside you are snug.
Breathe in the warmth.
Breathe out, and sink a little deeper."""),
("Watching The Snow", """There is nothing to do but watch.
Snow falls on the apple tree.
Snow falls on the old stone wall.
Snow falls on the roof above your head.
It makes no demand at all.
As it falls, the garden grows softer.
Sharp edges become gentle curves.
Your thoughts can soften in the same way.
What felt sharp this morning can grow round.
What felt loud can grow quiet.
You do not need to solve it tonight.
Rest is not something you have to earn.
You are allowed to stop now.
The day was enough, just as it was.
You did what you could with it.
Whatever is unfinished can wait until there is light.
Tonight belongs to sleep.
Notice how heavy your arms have become.
Notice how heavy your legs have become.
It is a pleasant, easy heaviness.
The chair holds you, as your bed holds you now.
Your breathing has found its own slow rhythm.
You do not need to guide it anymore."""),
("Drifting", """Let the picture begin to blur at its edges.
The window, the lantern, the falling snow.
You can see them, or you can simply feel them.
I will count slowly down from ten.
There is no need to count with me.
Ten. The garden is quiet.
Nine. Your eyes are heavy.
Eight. Your face is soft.
Seven. Your shoulders are loose.
Six. Your hands are warm and still.
Five. Your breath comes and goes.
Four. The blankets hold you close.
Three. The snow keeps falling.
Two. You are drifting now.
One. Rest.
There is nowhere else you need to be.
The snow will keep watch over the garden.
It will fall softly while you sleep.
If you wake in the night, listen for the hush.
Let it carry you back again.
Sleep gently.
Rest well.
Goodnight."""),
]
sents, idx = [], []
for name, block in S:
    idx.append([name, len(sents)]); sents += [l.strip() for l in block.split("\n") if l.strip()]
json.dump(sents, open("script.json","w"), indent=0); json.dump(idx, open("chapter_idx.json","w"))
print(len(sents), max(len(s.split()) for s in sents))
