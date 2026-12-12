'use strict';
// ─────────────────────────────────────────────────────────────
// Conversations, one per learning goal. Each is built from the
// matching section of the team's notes ("Current Notes"), and each
// opens with an italic line naming its learning goal in the
// syllabus's own words. They are played in this order, and each one
// hands off to the next:
//
//   1. Peasant          → 4 Standpoint   (asks the Countess; opens the front door)
//   2. Rapper           → 3 Time         (they ask each other: he asks about the past, she asks about the future)
//   3. Server           → 2 Connection   (asks the Countess)
//   4. Child            → 1 Ontology     (asks the Countess; then walks to her seat beside the guest)
//   5. Dinner Guest     → 5 Experience   (asks the Countess)
//   6. Patek & Philippe → 6 Making-with  (the Countess asks them)
//
// The whole game is meant to take 5 to 10 minutes, so each
// conversation keeps only what serves its own learning goal.
//
// The party takes place in late 1876, just after the Countess bought
// the watch, which sits in a glass case tonight. The peasant has only
// heard rumors about the future, from a strange fellow in the swirling
// light. Once the Countess has met that traveler (the rapper), she uses
// what he told her with everyone else.
//
// THE RULE FOR REPEATED FACTS: a fact is explained once, the first
// time the player hears it (in play order). Later conversations only
// refer back to it, naming who said it: "the man at my door" (peasant),
// "the traveler" (rapper), "the little one" (child). Those callbacks
// are what connect the learning goals.
//
// Line formats:
//   "Plain text"            → spoken by the character you are talking to
//   C("...")                → spoken by the Countess
//   "*Stage direction*"     → shown in italics
//   { who, text }           → any other named speaker
//   {time}                  → replaced with the in-game clock time
// Long lines are split into pages automatically.
// ─────────────────────────────────────────────────────────────

const C = text => ({ who: 'Countess', text });
const PATEK_SAYS = text => ({ who: 'Patek', text });
const PHILIPPE_SAYS = text => ({ who: 'Philippe', text });

const DIALOGUE = {

  // ── 1st. STANDPOINT (goal 4) ──
  peasant: [
    "*Learning Goal 4: Standpoint. Whose point of view? What does the thing request, allow or refuse, and of whom?*",
    "*A man in a patched coat stamps the snow off his boots by the front steps.*",
    "Evening, your ladyship. They say there's some marvel in a glass case in there. What's a thing like that for?",
    C("It is a watch for the wrist. But it was never neutral. What it is for depends on who you ask, because it was built for particular bodies."),
    "Whose?",
    C("One wrist, really: the bracelet is about 56 millimeters across inside, sized for a single wrist, not an average one. And great wealth: gold, diamonds and enamel, for 1,200 francs. That is partly why its buyer is a countess."),
    "Twelve hundred francs. Just to know the hour.",
    C("It asks for leisure too: a key to wind it and a watchmaker to keep it. It allows me to check the time discreetly under its lid, which matters in my company, where looking openly at the time seems rude. It refuses quick, practical use."),
    "Then it's no use to me. My hands are for work.",
    C("Exactly. Its function is local. A laborer or a servant has no use for it, and no means to buy or keep it. And since it was made for a woman, a man wearing it would seem effeminate. Men are its misfits."),
    "Funny. There's a rumor going round that it'll all flip one day: men wearing these like soldiers, and the ladies the odd ones out.",
    C("A rumor? From whom?"),
    "A strange fellow in your hall, standing in some swirling light. Says he's from a century and a half off, and that your own watch house will one day admit its ladies' watches were long just men's models made smaller.",
    "Clever men, mind, Patek and Philippe, to have invented the thing.",
    C("Careful. Mine is believed to be the first Swiss wristwatch, but I would be skeptical of calling it the first wristwatch ever. And no one famous designer deserves the credit. Its form was settled by clients, the market and workshop hands whose names were never written down."),
    "The swirling fellow quoted some writer called Pye: 'Design proposes. Workmanship disposes.' Hands like mine, maybe.",
    C("Perhaps. From out here in the snow it is a different thing entirely than from where I sit. I must meet this man."),
    "Then I'll not keep you in the cold. Here, let me get the door for you.",
  ],

  // ── 2nd. TIME (goal 3) ──
  // He asks about the past; she asks about the future. His closing
  // headlines are the future facts she uses with everyone else.
  rapper: [
    "*Learning Goal 3: Time. What is old in the new and new in the old? Who claims to have invented something?*",
    "*A man in sunglasses stands in the swirling light, checking his own wrist.*",
    C("So you are the man from a century and a half away."),
    "Guilty. Let's trade: you tell me your watch's past, and I'll tell you its future.",
    C("Then you first. Do people still wear watches on the wrist?"),
    "Everybody. But it starts out as yours: a woman's object, made for form and function, close kin to jewelry. A world war moves it onto men's wrists and it outgrows what it was made for. The one thing that never changes is status.",
    "Now you: how do you wind it?",
    C("With its little key."),
    "Wild. Adrien Philippe patented crown winding back in 1845, and yours still takes a key?",
    C("That is the old in the new. Most of my watch is old: the cylinder escapement is a design from the last century. And ladies have worn watches openly for generations, on chatelaines and chains. I only moved that visible jewel from the waist to the wrist. Surely in your time it is something new?"),
    "Not really. There's old in the new where I'm from too. It's still status and still jewelry, sold by the same Geneva house. Their ads say you never own a Patek, you just look after it for the next generation. That's inheritance as status. That's your world, Countess.",
    "*He turns his wrist so the stones catch the candlelight.*",
    "Where I'm from, I'm a famous artist with a drawer full of these. My famous friends send theirs off to be custom made, one of one. None of us need them to know the hour. It's about who you are, and who the watchmaker will make something for.",
    "The one I'd never part with is my grandfather's. Keeps lousy time. Doesn't matter.",
    C("Then what was the new in the old? What was truly new about mine?"),
    "Putting it on the wrist. Patek's catalogue calls yours a true timepiece made for the wrist, the bracelet secondary. Time got personal, readable at a glance. That's the new in the old. And now the two swap places: phones tell everyone the time, and the mechanical watch is the old object carrying the status.",
    "They say yours is the first wristwatch ever. True?",
    C("As I told the man at my door, I'm skeptical of that. Breguet was commissioned to make one for Caroline Murat, the Queen of Naples, back in 1810."),
    "Right. Patek claims the first Swiss one, Cartier the first men's in 1904. Even Patek's own catalogue only says yours 'may be considered one of the first modern wristwatches.'",
    C("So each 'first' is defined by whoever benefits from it. Tell me what it promises in your time. Mine promises feminine luxury."),
    "In the war it's recruited to promise masculine, modern efficiency, because soldiers need the time at a quick glance with danger all around. Today it promises heritage and permanence, an object meant to outlast its owner.",
    C("Then surely it replaces the pocket watch?"),
    "Nah. They live side by side for decades, divided by gender. It adds a new place on the body for time and status. Same with the phone later: it takes over telling time and leaves the watch free to be a symbol.",
    "Last one from me. Where has yours been?",
    C("Made in 1868, eight years unsold in the shop, and bought by me on the 13th of November."),
    "Where I'm from, it's number P-49 in Patek's own museum in Geneva. Maker, to countess, back to the maker as heritage.",
    C("How fitting. The house that sold it to me as jewelry will keep it as proof of its own origins."),
    "Headlines for your guests: factory time clocks, and watches shown off to millions. For your makers: girls painting radium dials, and smartwatches thrown away. If anyone asks how you know, cite Kopytoff and Cowan.",
    "Now go see your server. Nobody's seen more of this room than she has.",
  ],

  // ── 3rd. CONNECTION (goal 2) ──
  server: [
    "*Learning Goal 2: Connection. What is connected? What work is being done, by whom and by what?*",
    "*The server pauses beside the Countess, tray balanced on one hand.*",
    "Pardon me, madame. The gentlemen carry pocket watches and the ladies wear bracelets. The thing in your case looks like both.",
    C("It is both. A wristwatch connects two objects that already existed, the pocket watch and the bracelet. Patek Philippe's work was to fuse them into one."),
    "How did they join them?",
    C("That part is a black box, even to me. Its technology wasn't new: it winds with a key, the established standard, and that familiar foundation made it possible. Its real connections only show once it is worn. Through me."),
    "Through you, madame?",
    C("Imagine you are me. A pocket watch is exclusive enough to set upper- and middle-class men apart from the peasantry. This does something finer: it sets me apart from the other distinguished people at this very table, through a striking balance of form and function."),
    "So it's only for showing off?",
    C("It is logical for an invention to signal status. But don't take that as a trivial reading of its impact. Signaling status is a real way an invention changes the world."),
    C("Other inventions are aimed at the masses, and mass appeal tends to follow function. Mine hasn't enough practical advantage to pull people away from their pocket watches. It will take the traveler's war, soldiers needing the time instantly and hands-free."),
    "And why did it come to you?",
    C("Because of who made it and who bought it: an established Geneva house and an aristocratic client. That gives it built-in prestige and fixes its place in the social order. It is not just the first Swiss wristwatch. It is a Patek Philippe."),
    "Like this dinner. The guests see the table, never the kitchen.",
    C("Just so. And you carry things between all of us."),
    "The little one by the empty armchair hasn't stopped staring at your case. I think she's bursting to ask you something.",
  ],

  // ── 4th. ONTOLOGY (goal 1) ──
  child: [
    "*Learning Goal 1: The ontological question. What is this thing, and is it even an object? Where does it end?*",
    "*The little girl keeps glancing across the room at the glass case.*",
    "What is that thing? Is it a bracelet or a clock?",
    C("Both at once: an instrument that keeps time, and a jewel that hides it."),
    "Then why can't I see the time? It's all black and sparkly.",
    C("Its cover of black enamel and diamonds hides the dial, so it is meant to be looked at, not read. Nobody needs something this costly to know the hour. What it really tells people is who I am."),
    "That's not fair. The time belongs to everybody.",
    C("Does it? Time is part of the world itself, like light, gravity or cold. When only the wearer can open the lid, it is as if a little of time were hers to own. To privatize something so fundamental is very strange."),
    C("And the dial is my surprise. Everyone sees the diamonds and knows my rank, but I choose when to reveal the time, and to whom."),
    "Is the watch just the gold part?",
    C("It cannot run without its separate little key. It needs a wrist, the right manners, people who read the jeweled cover as rank, a watchmaker to keep it, and Geneva's observatory clocks to be 'right.' Its accuracy belongs to a city as much as to its gears."),
    "So the watch is bigger than the watch.",
    C("Exactly. Those are systems that belong to everyone. Where it ends is hard to say."),
    "Would Papa wear one?",
    C("Not here, not now. To a man it is a bracelet, something he cannot use at all."),
    "What was it before it was yours?",
    C("Parts in a Geneva workshop. Then, to Monsieur Patek, eight years of unsold stock. On my wrist, jewelry. One day, the traveler says, a museum exhibit nobody can buy or wind. And to the house, proof that you never own its watches, only look after them for your children."),
    "Like a chameleon!",
    C("Just like one. It becomes a different thing depending on where it is: what it is gets settled locally. Kopytoff, the traveler's scholar, calls this a thing's biography."),
    "So is it even a thing at all?",
    C("That is exactly the right question. It was never one self-contained invention. It was always a mix of tools, time, people and stories. Come, let me walk you to your seat beside my dear friend."),
    "*The little girl skips ahead to the armchair at the end of the table.*",
  ],

  // ── 5th. EXPERIENCE (goal 5) ──
  guest: [
    "*Learning Goal 5: Experience. How is it sensed, thought, felt, evaluated? What scenes and dramas does it stage?*",
    "*The little girl settles into the armchair. Beside her, the guest leans toward the Countess.*",
    "Countess, I passed your case: black enamel, rose-cut diamonds. It's jewelry, surely.",
    C("That is how it is sensed. But the house evaluates it the other way round: movement and dial first, decoration after, a true wristwatch. The wearer touches a jewel. The archive describes an instrument."),
    "Then why did you choose it?",
    C("Let the historians guess. Perhaps for the combination: a jewel made novel by the timepiece inside. A house building a lineage of technical firsts has reasons to stress the machine. I may value both. Sensing and evaluating can come apart."),
    "My husband simply carries a pocket watch.",
    C("Watch him draw it out on its chain and flip it open in public. It performs authority, punctuality and respectability. Now that clerks own cheap watches, the chain does the work: heavy gold, plated, or none at all reads as rank at a glance."),
    "Would I ever catch you checking the time in the middle of dinner?",
    C("Never, and that is the point. Mine turns a man's public gesture into a woman's discreet one: a hand, a lifted lid, a glimpse of the dial inside a jewel. I choose when to be seen looking. It casts me as refined and in control."),
    C("Though the scene has a supporting cast: the key, the watchmaker who regulates it, and one day the archive that calls it 'the first.'"),
    "Will it always be played that way?",
    C("The traveler says the gesture barely changes, only who performs it and for whom: a soldier's quick glance, a worker's punctual wrist where time is money, and, once phones tell the time for free, a status signal shown off to millions. My concealment becomes display."),
    C("Men's watches will even insist they are soldiers' equipment, not jewelry, a denial that only makes sense because the wristwatch began as a woman's jewel. And an heirloom, like the traveler's grandfather's watch, becomes closer to a relative than a tool."),
    "The same little gesture, and so many plays.",
    C("A lid to lift, a quick glance, a wrist to show off. A woman's jewel becomes a man's instrument, then a luxury signal whose logic returns to mine."),
    C("And up close, its particulars, the hidden dial and the little key, keep it between jewel and watch, so its story gets told twice: first as a countess's jewel, later as the start of the house's own history."),
    "Then put the rest to the makers. Patek and Philippe are waiting by the glass case.",
  ],

  // ── 6th. MAKING-WITH, AND WHAT REMAINS (goal 6) ──
  // The Countess asks the questions; the makers answer.
  makers: [
    "*Learning Goal 6: Making-with, and what remains. With whom and with what is it made? What does it become after use?*",
    "*With every guest seated, Patek and Philippe wait beside the glass case, looking pleased with themselves.*",
    PATEK_SAYS("Countess! Our two names, in the place of honor."),
    C("Your names, yes. But tonight I want to hear about everyone and everything else in it. What is it made of?"),
    PHILIPPE_SAYS("Gold, mined, refined and alloyed. Diamonds, mined and cut. Enamel, glass fused to metal by firing. Steel and brass. All from mines and workshops far from Geneva, and none of them visible in the finished piece."),
    C("And whose ground did my diamonds come from?"),
    PATEK_SAYS("Most likely Brazil, which has led the trade for 150 years since India's mines declined, or older Indian stones recut."),
    C("So a jewel on a Hungarian countess's wrist ties her, through a Geneva workshop, to mines on other continents. And what makes it go?"),
    PHILIPPE_SAYS("Your fingers on the key. A mechanical watch runs on human energy."),
    C("The traveler says later watches will run on batteries, moving their power from the hand to mines and power grids."),
    C("Now, honestly: did the two of you make it?"),
    PATEK_SAYS("Well, it is a Patek Philippe, so naturally..."),
    PHILIPPE_SAYS("Antoine. Be honest. Geneva has divided its labor since about 1660: masters here finish, while the movements are made by farmers working at home. The name on the dial is the firm's. The work is dozens of unnamed hands."),
    C("Whose hands, mostly?"),
    PHILIPPE_SAYS("More and more, women's: a third to half of Swiss watch workers before the century is out, treated as cheap, compliant labor. Home workers are paid least, often with their children beside them. A visitor in 1861 found most earned little more than their keep."),
    C("Cowan argues that women's cheap labor shapes whole industries. It is a double erasure: women are among the first wearers and many of the makers, yet the histories will celebrate male founders and male buyers."),
    C("And worse is coming. The traveler says watches will be made to glow with radium paint, brushed on by young women it will poison. The watch that ends up on everyone's arm will be made at the cost of women's health."),
    PHILIPPE_SAYS("Then the story of the watch ought to carry their names, not just ours."),
    C("The man at my door quoted Pye: 'Design proposes. Workmanship disposes.'"),
    PHILIPPE_SAYS("True. At every step a careless hand could spoil it. Pye calls that the workmanship of risk, as against the workmanship of certainty, where machines fix the result in advance."),
    C("A cheap battery watch is certainty, and keeps better time than mine. So a luxury buyer pays not for accuracy but for risk: hand-finishing, engraving and gem-setting that could have gone wrong."),
    PATEK_SAYS("Then its quality was decided by the workers, not by us."),
    C("Workers whose names were never recorded. Pye warns that we credit design for what workmanship achieves. Last of all: what becomes of it?"),
    PHILIPPE_SAYS("Most old gold watches are melted down. Yours will survive because it was singularized, set apart as special, and collected."),
    C("By your own house, as P-49 in its museum. Your house will own the watch, its sales ledger and its story, including the claim that it is 'the first Swiss wristwatch.' Its afterlife is controlled by the brand that benefits from it."),
    PHILIPPE_SAYS("Most watches that last live on in families instead, and that depends on maintenance. Our house will service any watch it has made since 1839."),
    C("So repairers are another invisible cast. A watch they can mend is handed down, while the traveler's sealed smartwatches are thrown away within a few years."),
    C("And in ten thousand years?"),
    PATEK_SAYS("The gold and diamonds would last. The steel would rust and the enamel crack. An archaeologist might see only a bracelet."),
    C("So what remains looks like jewelry, which brings us back to the little one's question: what is this thing? Behind your names stand miners, home workers, poisoned painters and repairers."),
    C("Watches of certainty are thrown away when the battery dies. Watches of risk are cared for and handed down. A watch's worth comes less from how well it tells time than from the human risk and care built into it, and the care people go on investing in it."),
  ],
};
