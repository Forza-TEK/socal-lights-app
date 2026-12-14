import json
sections={
"Welcome":"""Welcome. Tonight, you have nowhere to be but here.
Let your body settle into a comfortable place.
Pull the covers close, if that feels good.
The day is over now.
You do not need to finish anything else.
Tonight I will tell you a quiet story.
It is a story about a night ferry.
It sails slowly toward a group of small, still islands.
Nothing surprising will happen on this journey.
There is nothing you need to remember.
You may follow along, or you may drift.
If sleep arrives early, that is perfectly fine.
The ferry will carry on without any help from you.
Let your eyes close when they are ready.""",
"Settling In":"""Before we board, take a slow breath in.
And let it go, long and easy.
Breathe in again, gently through your nose.
Feel your chest and belly rise.
Now breathe out, and let your shoulders drop.
Once more, a soft breath in.
And an even slower breath out.
Let your breathing return to its own pace.
It does not need your attention now.
Let your forehead become smooth.
Let your eyes rest, heavy and still.
Unclench your jaw, just a little.
Let your neck grow soft.
Let your arms lie loose beside you.
Let your hands be open and warm.
Feel your back supported from below.
Let your hips grow heavy.
Let your legs rest completely.
Let your feet fall gently to either side.
Your whole body is ready to be carried.
Notice the weight of your head on the pillow.
Let that weight be fully held.
Let your cheeks and tongue relax.
There is nothing you need to say now.
Notice how the bed rises to meet you.
You can trust it to hold you.""",
"The Harbor":"""Picture a small harbor just after sunset.
The sky is a deep and gentle blue.
A few early stars have appeared above the water.
You are walking along an old wooden pier.
The boards are smooth and solid under your feet.
The air smells of salt and clean rope.
Small boats rock quietly in their places.
You can hear water lapping against the posts.
It makes a soft and patient sound.
At the end of the pier, a ferry is waiting.
It is white, with a band of dark green.
Warm yellow light glows in its round windows.
There is no line, and there is no hurry.
A woman in a thick wool sweater stands by the ramp.
She has kind eyes and an unhurried voice.
Good evening, she says. We have been expecting you.
You hand her a small paper ticket.
She looks at it and nods.
The islands are lovely tonight, she tells you.
You step up the ramp and onto the deck.
A gull calls once, far away.
Then everything is quiet again.
You walk slowly, one easy step at a time.
There is no one here who needs you.
The lamps along the pier begin to glow.
Each one makes a small circle of light.""",
"Setting Sail":"""The deck moves very gently beneath you.
It feels like being held in a slow cradle.
Somewhere below, an engine begins to hum.
The sound is low, warm, and even.
The woman loosens the thick rope from the post.
She coils it neatly and sets it down.
The ferry eases away from the pier.
A ribbon of water opens behind the stern.
You watch the harbor slowly grow smaller.
The lamps along the shore become tiny golden dots.
Every worry you carried today belongs to that shore.
You do not need to take it with you.
It can wait there until morning.
With each moment, the shore grows softer.
The water between you grows wider.
You feel lighter as the distance grows.
The ferry turns toward the open sea.
Ahead there is only calm water and evening sky.
You rest your hands on the smooth wooden railing.
The wood still holds a little warmth from the sun.
A small bell sounds once, clear and soft.
It tells the harbor that you are on your way.""",
"On The Water":"""You find a wooden bench near the railing.
A folded blanket is waiting for you there.
It is thick, soft, and the color of oatmeal.
You wrap it around your shoulders.
Its warmth reaches you almost at once.
The breeze is cool on your cheeks.
The rest of you is snug and warm.
The sea rolls in long, slow swells.
The ferry rises gently on each one.
And then it settles gently down again.
Rising, as you breathe in.
Settling, as you breathe out.
You do not have to keep the rhythm.
The sea keeps it for you.
The moon lifts slowly above the horizon.
It lays a silver path across the water.
The ferry follows that path without any effort.
A few seabirds glide past on their way home.
They fold their wings and are gone into the dusk.
Everything out here knows when it is time to rest.
You watch the foam curl beside the hull.
It glows white, then fades into the blue.
More stars appear, a few at a time.
You do not try to count them all.
The blanket stays warm around you.
Your breathing has grown slow and deep.""",
"The Cabin Below":"""After a while, the woman comes to find you.
There is a cabin ready below, she says.
You have a long and quiet crossing ahead.
She leads you down a short, narrow stair.
Each step takes you somewhere warmer and quieter.
She opens a small door with a brass handle.
Inside is a little cabin lined with honey colored wood.
A lamp glows softly beside a narrow bed.
There is a round window just above the pillow.
On a tiny table sits a mug of warm milk.
You take a slow sip, and it is just right.
The sheets are clean and smell of fresh air.
You slip beneath them and stretch your legs.
Then you let them rest.
The pillow cradles your head exactly as it should.
The woman turns the lamp down low.
Sleep whenever you like, she says softly.
We will look after the boat.
She closes the door with a gentle click.
You have nothing at all to watch over.""",
"The Crossing":"""Through the round window, you can see the sea.
The waves pass by, one after another.
Each one is a little like the last.
You can count them, if you wish.
Or you can simply let them go by.
The engine hums its low and steady note.
The wooden walls creak softly, now and then.
It is the friendly sound of a sturdy old boat.
It has made this crossing a thousand times.
It knows the way in the dark.
You feel the gentle roll of the water.
It rocks you a little to one side.
Then it rocks you a little back again.
Your head feels heavy on the pillow.
Your arms feel heavy on the sheet.
Your legs feel warm and pleasantly still.
A thought may drift into your mind.
Let it float past, like a leaf on the water.
You do not need to reach for it.
Another wave will carry it away.
The blanket moves softly as you breathe.
The lamp glows as small and warm as an ember.
Somewhere above, the woman is humming quietly.
You cannot quite hear the tune.
It does not matter at all.""",
"The Quiet Islands":"""Far ahead, the first island appears.
It is a soft, dark shape against the stars.
A single lantern burns beside its little dock.
The ferry slows, but it does not wake you.
On this island, the gardens are resting.
The paths are empty and washed in moonlight.
A small stone house keeps one window glowing.
Inside, someone has banked the fire for the night.
The ferry glides quietly past.
The second island is covered in tall pines.
Their branches barely stir in the evening air.
You can smell them, green and sweet.
Deer are curled among the ferns, fast asleep.
The ferry moves on, as softly as before.
The third island has a long pale beach.
The tide slides up the sand and slips away.
It leaves the shore smooth and untouched.
Every footprint from the day has been washed clear.
Your mind can be smooth like that sand.
Nothing written there needs to stay tonight.
The fourth island is small and round.
A single old tree stands in its center.
Its roots are deep, and it is in no hurry.
You can rest as deeply as that tree.""",
"Drifting":"""The islands fall gently behind you now.
The water grows even calmer than before.
You are somewhere between one shore and the next.
In this place, no one needs anything from you.
There are no messages to answer.
There are no plans to make.
There is only the slow movement of the sea.
There is only your own quiet breathing.
Your feet are deeply relaxed.
Your ankles and knees are loose.
Your belly is soft.
Your chest moves easily.
Your shoulders have let go completely.
Your jaw is slack and comfortable.
Your eyes have no work left to do.
You are warm, and you are safely tucked in.
The boat is steady.
The night is wide and gentle.
You can let yourself drift now.
Nothing will be lost while you sleep.
Sink a little deeper into the mattress.
Let the next breath be easy.
And the one after that.
There is no right way to fall asleep.
Your body remembers how.
You can simply let it happen.
All is calm on the water tonight.""",
"Ocean Waves Only":"""The last lantern fades into the distance.
My voice will grow quiet soon.
The waves will stay with you through the night.
If you are still awake, that is all right.
Simply rest, and listen to the water.
Each wave arrives, and each wave leaves.
You do not need to follow them.
Let them rock you, softly and slowly.
The ferry knows the way.
Goodnight. Rest well, and sail gently on.""",
}
s=[];starts={}
for k,v in sections.items():
    starts[k]=len(s); s+=[l for l in v.split("\n") if l.strip()]
json.dump(s,open("episodes/2026-12-14-waves-story/script.json","w"),indent=0)
json.dump(starts,open("episodes/2026-12-14-waves-story/chapter_idx.json","w"))
print(len(s),max(len(l.split()) for l in s))
