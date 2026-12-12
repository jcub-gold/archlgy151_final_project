'use strict';
// ─────────────────────────────────────────────────────────────
// Conversations, one per learning goal. Each is built from the
// matching section of the team's notes ("Current Notes").
// They are played in this order, and each one hands off to the next:
//
//   1. Peasant          → 4 Standpoint   (asks the Countess; opens the front door)
//   2. Rapper           → 3 Time         (they ask each other: he asks about the past, she asks about the future)
//   3. Server           → 2 Connection   (asks the Countess)
//   4. Child            → 1 Ontology     (asks the Countess; then walks to her seat beside the guest)
//   5. Dinner Guest     → 5 Experience   (asks the Countess)
//   6. Patek & Philippe → 6 Making-with  (the Countess asks them)
//
// The party takes place in late 1876, just after the Countess bought
// the watch, which sits in a glass case tonight. The peasant has only
// heard rumors about the future, from a strange fellow in the swirling
// light. Once the Countess has met that traveler (the rapper), she uses
// what he told her with everyone else.
//
// THE RULE FOR REPEATED FACTS: a fact is explained in detail the first
// time the player hears it (in play order). Later conversations only
// refer back to it, naming who said it: "the man at the door" (peasant),
// "the traveler" (rapper), "the little one" (child), "my friend at the
// table" (guest). Those callbacks are what connect the learning goals.
// The rapper's closing briefing names future events in headlines only,
// so the Countess has heard of everything she later explains.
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

  // ── 1st. STANDPOINT (goal 4): whose point of view, and whose function? ──
  // First in play order, so it carries the full detail on price, the lid,
  // the key, the misfits and the "first" claims.
  peasant: [
    "*A man in a patched coat stamps the snow off his boots by the front steps.*",
    "Evening, your ladyship. Cold night for a party. They're saying you've put some marvel on show in there, in a glass case. What's a thing like that for?",
    C("It is a watch. But what it is for depends on who you ask. It was never neutral. It was built for particular bodies."),
    "Whose?",
    C("One wrist, really. The bracelet is about 56 millimeters across inside. It was sized for a single wrist, not an average one."),
    "So I could wear it, if my wrist were thin enough?",
    C("Above all, it asks for great wealth. Gold, diamonds and enamel. I paid 1,200 francs for it, a price only the very rich could pay. That is partly why its buyer is a countess."),
    "Twelve hundred francs. Just to know the hour.",
    C("It asks for leisure too: a key to wind it and a watchmaker to keep it. In return it lets me check the time discreetly, under the lid. In my company, looking openly at the time can seem rude."),
    "And what won't it do?",
    C("Quick, practical use. It is far slower to read and to keep running than an open-faced watch."),
    "Then it's no use to me. My hands are for work, not for lifting lids and turning keys.",
    C("You're right. A laborer, a servant or a factory worker has no use for a jeweled bracelet that must be opened, wound and protected, and no means to buy or keep one."),
    "And no man would be caught dead wearing it.",
    C("Also true. It was made for a woman, and men are its misfits. Something on a man's wrist would mark him as effeminate."),
    "Funny you say that. There's a rumor going round the street tonight that it'll all flip one day. Men wearing these on their wrists like soldiers, and the ladies left as the odd ones out.",
    C("A rumor? And who is spreading that?"),
    "A strange fellow inside your hall, standing in some swirling light over in the corner. He stepped out for air a while ago, shivering, asking everyone what year it was.",
    "Says he comes from a century and a half off. Says a gentleman of your own watch house will admit one day that their ladies' watches were long just men's models made smaller.",
    C("How very strange. Then I must meet this man."),
    "Strange or not, he talked about your watch like he knew it better than its makers. Clever men, mind, Patek and Philippe, to have invented the thing.",
    C("Careful. Mine is believed to be the first Swiss wristwatch, and the house is proud of that. But I would be skeptical of calling it the first wristwatch ever, or of saying they invented the wristwatch itself. The two watches most often called the first came about in opposite ways."),
    C("Caroline Murat, the Queen of Naples, commissioned hers from Breguet in 1810, so the client drove the design."),
    C("Mine was made in 1868 and not sold until 1876. Nobody knows who first ordered it. It seems to have been made on speculation."),
    "Then who designed it?",
    C("No single famous designer deserves the credit. Its form was settled by clients, by the market, and by workshop hands whose names were never written down."),
    "That's near enough what the swirling fellow said. He quoted some writer called Pye: 'Design proposes. Workmanship disposes.'",
    "Hands like mine, maybe.",
    C("Perhaps. From where you stand out in the snow, it is a different thing entirely than it is from where I sit, or from where a clerk would stand."),
    "Well, I'll not keep you out in the cold. Go and find that fellow in the swirling light, your ladyship. Here, let me get the door for you.",
  ],

  // ── 2nd. TIME (goal 3): what is old in the new, and new in the old? ──
  // The rapper asks about the past; the Countess asks about the future.
  // He confirms the peasant's rumor, and his closing briefing gives her
  // the headlines she will use with everyone else.
  rapper: [
    "*A man in sunglasses stands in the swirling light, checking his own wrist.*",
    C("So you are the man the whole street is whispering about. They say you come from a century and a half away."),
    "Guilty. And I came all that way to see that watch, Countess. Mind if I ask you about it?",
    C("Only if I may ask about yours. Where you come from, do people still wear watches on the wrist?"),
    "Everybody does. Men, women, everyone. But it started out as yours: a woman's object, made for form and function, close kin to jewelry.",
    "A world war moved it onto men's wrists, and it outgrew what it was made for. The one thing that never changed is status.",
    C("So the rumor the man at my door heard is true."),
    "Every word. Now me: how do you wind it?",
    C("With its little key. The very key the man at my door said he would never have time to turn."),
    "See, that's wild to me. Your own maker, Adrien Philippe, patented crown winding back in 1845. And yours still takes a key?",
    C("I admit most of it is old. The movement uses a cylinder escapement, a design from the last century."),
    C("Even the way I wear it is inherited. Ladies have worn watches openly for generations, on chatelaines at the waist or long chains at the neck, outside our clothes rather than hidden in a pocket."),
    C("I have only moved that tradition of the watch as visible jewelry from the waist to the wrist. Now you: surely in your time it has become something entirely new?"),
    "Honestly? Not really. A luxury watch is still a status symbol and still a piece of jewelry. And it's the same Geneva house selling the idea.",
    "Their ads say you never really own a Patek, you just look after it for the next generation. That's inheritance as status. That's your world, Countess.",
    C("And you wear one yourself, I see."),
    "*He turns his wrist so the stones catch the candlelight.*",
    "This one? Just one of my collection. Where I'm from, I'm a pretty famous artist. I make music and perform for crowds bigger than this whole city. I've got a drawer full of these, and I barely check the time on any of them.",
    "And it's not just me. Most of my friends are famous too: singers, athletes, actors. A lot of them have sent their watches off to be custom made. Their own dial, their own stones, one of one.",
    "Funny thing, though. The one I'd never part with isn't even the flashiest. It was my grandfather's. Keeps lousy time. Doesn't matter.",
    "None of us need any of that to know the hour. It's about who you are, and who the watchmaker will make something for.",
    C("Then you are not so different from me. My watch came from a famous house, at a price that made the man at my door gasp."),
    "Exactly. It's access to the maker. Back then it was countesses. Now it's people like us.",
    C("Then what was actually new about mine?"),
    "Putting it on the wrist. Patek's museum catalogue calls yours a true timepiece meant for the wrist, with the bracelet secondary, not a bracelet with a watch stuck on.",
    "Time got personal, readable at a glance. Except now the old and the new swapped places. Phones tell the time for everybody, and the mechanical watch is the old object carrying the status.",
    C("Phones?"),
    "Long story. Next question: they say yours is the first wristwatch ever made. True?",
    C("As I told the man at my door, I'm skeptical of that. Breguet was commissioned to make one for Caroline Murat, the Queen of Naples, back in 1810."),
    "Right. And Patek claims the first Swiss one in 1868, and Cartier claims the first men's in 1904. Even Patek's own catalogue only says yours 'may be considered one of the first modern wristwatches.'",
    C("So each 'first' is defined by whoever benefits from it."),
    "Pretty much. Read every claim skeptically. Your turn.",
    C("Tell me what it promises in your time. Mine promises feminine luxury."),
    "It keeps getting recruited for new promises. In the war it promised masculine, modern efficiency. Officers used it to time an artillery barrage with the infantry advance right behind it.",
    "Today it promises heritage and permanence. An object meant to outlast its owner.",
    C("Then the wristwatch must have replaced the pocket watch?"),
    "Nah. For decades they lived side by side, divided by gender. What it added was a new place on the body for both time and status.",
    "Same pattern later. The phone didn't replace the watch either. It took over the practical job of telling time and left the watch free to be mostly a symbol.",
    "Even a cheap quartz watch, the kind that runs on a little battery, keeps better time than yours ever did. Nobody buys a Patek for accuracy.",
    "Last one from me. Where has yours been?",
    C("It was made in 1868 and waited unsold for eight years. I bought it on the 13th of November, 1876, for those 1,200 francs."),
    "And where I'm from, it sits in Patek Philippe's own museum in Geneva, open since 2001, as inventory number P-49. Maker, to aristocrat, and back to the maker as heritage.",
    C("How fitting. The house that sold it to me as jewelry will keep it as proof of its own origins."),
    C("You have told me a great deal. My guests will have questions for me tonight, and I have questions of my own for my watchmakers."),
    "Then a few headlines for your guests. After the war, everyone's day runs on the clock: factory time clocks, train timetables, school bells. Men's watches get huge and come with pilot ads.",
    "The steel Patek everyone wants has a waitlist years long, and money still can't promise you one. And more women buy the 'men's' watches for themselves.",
    "For your makers: ask who really built that watch. Tell them about the girls who'll paint glowing radium dials. And about smartwatches with sealed batteries that get thrown out after a few years.",
    "And if anyone asks how you know, I read up before I came. A scholar named Kopytoff says things have biographies. A historian named Cowan says women's cheap labor shapes whole industries. Pye, I already quoted to your man outside.",
    C("I shall remember all of it. Where should I begin?"),
    "With your server. She's been carrying plates past every guest all night. Nobody's seen more of this room than she has.",
  ],

  // ── 3rd. CONNECTION (goal 2): what is connected, and what work is being done? ──
  // New here: the fusion of two objects, the black box, setting her apart
  // from other distinguished people, maker and client. The key and the war
  // are callbacks to the traveler.
  server: [
    "*The server pauses beside the Countess, tray balanced on one hand.*",
    "Pardon me, madame. I've carried plates past every guest tonight, and every eye in this room keeps drifting to that glass case.",
    C("You see more of this room than anyone. What have you noticed?"),
    "The gentlemen all pull pocket watches from their waistcoats. The ladies all wear bracelets. Yours looks like both.",
    C("It is both. A wristwatch connects two objects that already existed, the pocket watch and the bracelet. The work of Patek Philippe was to fuse them into one."),
    "So they invented something completely new?",
    C("Not quite. As the traveler in the corner teased me, it still winds with a key, the established standard of the day. That familiar foundation is what made it possible."),
    "Then how did they join the two together?",
    C("Even I couldn't tell you. How the fusion was achieved is something of a black box. Its real connections only become visible once it is worn. Through me."),
    "Through you, madame?",
    C("Imagine you are me. A pocket watch is exclusive enough to set upper- and middle-class men apart from the peasantry."),
    C("This does something finer. It sets me apart from the other distinguished people at this very table, through a striking balance of form and function."),
    "So it's only for showing off?",
    C("Don't be too quick to call that trivial. Signaling status is a real way an invention changes the world. Some inventions are aimed at the masses, and mass appeal tends to follow function."),
    "Will everyone wear one someday? Even people like me?",
    C("Eventually, but not because of me. Its practical advantage isn't great enough to pull people away from their pocket watches. It will take the war the traveler spoke of, soldiers needing the time at a glance, hands free."),
    "And why did it come to you, and not to some other lady?",
    C("Because of who made it and who bought it. An established Geneva house, and an aristocratic client. That gives it built-in prestige and fixes its place in the social order."),
    C("It is not only a wristwatch. It is a Patek Philippe. The name is one of its connections too."),
    "A bit like this dinner, then. The guests only see the table, never the kitchen.",
    C("Just so. And you are the one carrying things between all of us."),
    "Speaking of guests, madame, the little one by the empty armchair hasn't taken her eyes off your glass case all evening. I think she's bursting to ask you something.",
    C("Then I shan't keep her waiting."),
  ],

  // ── 4th. ONTOLOGY (goal 1): what is this thing, and is it even an object? ──
  // New here: looked at not read, privatized time, where it ends, settled
  // locally, Kopytoff's biography. The lid, the key, the museum and
  // "Generations" are callbacks.
  child: [
    "*The little girl keeps glancing across the room at the glass case.*",
    "What is that thing in the glass case? Is it a bracelet or a clock?",
    C("Both, and that is the interesting part. It is a watch made for the wrist. The first Swiss one, if you believe the house that made it."),
    "Then why can't I see the clock? It's all black and sparkly.",
    C("That is a cover of black enamel set with diamonds. It hides the dial. So when I wear it, it is meant to be looked at, not read."),
    "A clock you can't read is a silly clock.",
    C("Is it? The traveler in the corner owns a whole drawer of watches and barely checks the time on any of them. Nobody needs something this costly just to know the hour. What it really tells people is who I am."),
    "Can I see what time it is on it?",
    C("Not tonight. It sits in its case with the lid shut. If it were on my wrist, I would lift the lid and glance down, quietly, as I told the man at the door, and you would have to take my word for the time. Only the person wearing it gets to look."),
    "Why does it hide the time?",
    C("When I wear it, everyone can see the diamonds and know my rank. But the dial is my surprise. I choose when to reveal it, and to whom."),
    "That's not fair. The time belongs to everybody.",
    C("Does it? Time is like light, or gravity, or cold: part of the world itself. A watch that only its owner can open behaves as if a little of time were hers to keep."),
    C("To privatize something as fundamental as time is a very strange thing to own."),
    "Is the watch just the gold part?",
    C("Good question. It cannot even run on its own. It needs that separate little key, the one the traveler laughed at. Lose the key and the watch stops."),
    C("It needs a wrist, a body, and the right manners to be worn. And it needs people around me who see the closed, jeweled cover and read it as a sign of rank."),
    C("Even its timekeeping is borrowed. It is only 'right' when it matches the time kept by Geneva's observatory and public clocks. Its accuracy belongs to a city as much as to its gears."),
    "So the watch is bigger than the watch.",
    C("Exactly. A key, a watchmaker who keeps it running, a society that reads it and a whole city's time all complete it. Those are systems that belong to everyone."),
    "Would Papa wear one?",
    C("Not today. To a man it is a bracelet, so he could not use it at all. Though the traveler says that will change."),
    "What was it before it was yours?",
    C("It has been many things. In the Geneva workshop in 1868, a set of parts being put together. Then eight years as unsold stock in Monsieur Patek's shop. On my wrist, jewelry. Tonight, in that case, something to be admired."),
    "Like a chameleon!",
    C("Just like one. The traveler told me a scholar named Kopytoff calls this a thing's biography: the same gold and steel become something new as they move from being sold to being kept."),
    "Will it be mine one day?",
    C("Perhaps. The traveler says the house will tell people they never truly own its watches, only look after them for their children. But mine, he says, will end its days in a museum, a one-of-a-kind exhibit that nobody can buy or wind."),
    "So is it even a thing at all?",
    C("That is exactly the right question. It was never one neat invention. It was always a mix of tools, time, people and stories."),
    "Will you sit with me at dinner?",
    C("Better than that. Come, let me walk you to your seat, right beside my dear friend at the end of the table. I expect she has questions of her own."),
    "*The little girl skips ahead to the armchair at the end of the table.*",
  ],

  // ── 5th. EXPERIENCE (goal 5): how is it sensed, and what scenes does it stage? ──
  // New here: sensed vs evaluated, the five scenes as performances, the
  // particulars, the two stories. The future facts are the traveler's
  // headlines, which she now reads as scenes.
  guest: [
    "*The little girl settles into the armchair. Beside her, the guest leans toward the Countess.*",
    "Countess, the little one can't stop talking about your new treasure in the glass case. Nor can anyone else at this table. What is it, really?",
    C("Tell me what you saw when you passed the case."),
    "A cover of black enamel, little rose-cut diamonds. It's jewelry, surely.",
    C("That is what the eye meets first. The dial only appears when the lid is lifted, and it only runs when someone winds it."),
    C("The house will describe it the other way round. The traveler says its museum catalogue puts the movement, the dial and the winding first and the decoration after: a true wristwatch, not a bracelet that happens to carry a watch."),
    "So which is it?",
    C("Both, as I told the little one. Which one you see depends on who is judging, and why. A house building a lineage of technical firsts has reasons to stress the machine. The wearer touches a jewel. The archive describes an instrument."),
    "Then why did you choose it?",
    C("Let the historians guess. Perhaps for the combination: a piece of jewelry made novel by the timepiece inside it."),
    "They do call you a noted intellectual.",
    C("Then I may be allowed to value both. It is sensed as jewelry, and evaluated by its maker as a timepiece."),
    "My husband simply carries a pocket watch. Why not do the same?",
    C("Watch him tonight. He draws it from his waistcoat on its chain and flips the case open, in public. It performs authority, punctuality and respectability. The man who can produce the exact time is the man in charge of it."),
    C("And notice the chain. It shows his wealth even while the watch stays in his pocket. The chain is the part other people actually see."),
    "But every clerk has a watch these days.",
    C("Which is why the chain does the work. Cheaper watches are reaching the middle class, so owning one no longer marks a man as wealthy. A heavy gold chain, a clerk's plated one, a laborer with none: each reads as a rank at a glance."),
    C("Some wear pinchbeck, imitation gold, to perform a respectability they cannot quite afford. Good work in pinchbeck can beat bad work in gold. The street sees the performance, not the metal."),
    C("And so much of mine comes from his: the movement, the case, the idea of carrying time on the body. The traveler and I agreed it is more old than new."),
    "And when you wear it, would I ever catch you checking the time in the middle of dinner?",
    C("Never, and that is the point. As I told the man at the door, checking the time openly here looks rude. So my watch moves time from a man's public gesture to a woman's discreet one: a hand, a lifted lid, a glimpse of the dial inside a jewel."),
    C("I know the hour without seeming to watch the clock, and I choose when to be seen looking."),
    "It makes you seem very much in control.",
    C("Refined and in control, yes. But the scene has a supporting cast: the key, the watchmaker who regulates it, and one day the archive that will call it 'the first.'"),
    "Will every lady wear one, do you think?",
    C("Not for long. The traveler told me of a great war, officers timing their barrages. The very glance my cover refuses becomes a soldier's necessity. Soldiers make it masculine and practical, and war itself becomes a selling point."),
    C("Behind that scene stand the women who paint glowing dials. I mean to ask Messieurs Patek and Philippe about them."),
    C("And afterward, in his world of factory time clocks, train timetables and school bells, the watch casts its wearer as punctual and productive. Clock time becomes a total social fact. Time is money."),
    "And after that?",
    C("Then his phones tell the time for free, and that is exactly what makes a mechanical watch a status signal again: craft, rarity and access to the maker, just like mine."),
    C("But the stage grows. He and his famous friends show their watches on stages and in pictures to millions, not to a drawing room."),
    "So no more hiding it under a lid?",
    C("The opposite. The gesture is no longer checking the time but making sure others see your wrist. My concealment becomes maximal display."),
    C("Even his giant pilot watches make sense now. They insist they are equipment, not jewelry, a denial that only makes sense because jewelry was the wristwatch's original, feminine identity."),
    C("And his years-long waitlists make the signal about permission: being allowed to buy at all."),
    C("While women buying 'men's' watches for themselves, and houses dropping the labels, recast the wearer again: a woman buying in her own right, not displaying a family's wealth."),
    "And when we are all gone?",
    C("Then the watch is inherited. The traveler's dearest watch is his grandfather's, and he says it keeps lousy time and it doesn't matter. The gesture becomes wearing something that once sat on someone else's wrist."),
    C("The audience is the family, and the wearer becomes the guardian of a memory. In Kopytoff's terms the watch is singularized, taken out of buying and selling, closer to a family member than a tool."),
    C("It still needs winding, repair and service so it can be handed on again. And heirlooms will mostly pass from father to son, though the wristwatch began on a woman's wrist."),
    "The same little gesture, and so many different plays.",
    C("Exactly. A chain to display, a lid to lift, a dial to glance at, a heavy case to show off, an heirloom to hand down. A woman's jewel becomes a man's instrument, then a luxury signal and heirloom whose logic returns to mine."),
    "I wish I could hold it.",
    C("Come to the case after dinner and I will open it for you. You will feel the weight of the gold, and see the black enamel, the rose-cut diamonds, the hinge of the lid, the dial hidden underneath, and the small key it needs to wind."),
    C("Those particulars complicate the house's story that this is the ancestor of every modern wristwatch. Nothing about using it is a quick glance, and it still winds with a key despite that 1845 crown."),
    C("And yet it isn't simply a jewel either. Under the cover is a real timepiece built for the wrist. Its particulars keep it between the two."),
    "So its story could be told either way.",
    C("It will be told twice. First as jewelry bought by a countess. Later, by the house, as the beginning of its own history. Same object, two stories, and its particulars let you see the gap between them."),
    "Then put the rest of your questions to the makers themselves. Messieurs Patek and Philippe are waiting by the glass case.",
    C("That is exactly where I am going next."),
  ],

  // ── 6th. MAKING-WITH, AND WHAT REMAINS (goal 6): with whom, with what, and what after? ──
  // The Countess asks the questions; the makers answer. She brings in
  // what the man at the door, the traveler, the little one and her friend
  // at the table said, and the makers fill in the full detail.
  makers: [
    "*With every guest now seated, Patek and Philippe wait beside the glass case, looking pleased with themselves.*",
    PATEK_SAYS("Countess! We do hope the watch pleases you. Our two names, in the place of honor at your party."),
    C("Your names, yes. But tonight I would like to hear about everyone and everything else in it. What is it made of?"),
    PHILIPPE_SAYS("Gold, mined, refined and alloyed. Diamonds, mined and cut. Enamel, which is glass fused to metal by firing. And steel and brass for the movement."),
    PHILIPPE_SAYS("Each comes from mines, refineries and cutting workshops far from Geneva. None of them are visible in the finished piece."),
    C("And whose ground did my diamonds come from?"),
    PATEK_SAYS("Most likely Brazil. Brazil had led the trade for some 150 years, since India's ancient mines declined. Or they may be older Indian stones, recut and reused."),
    C("Not South Africa?"),
    PATEK_SAYS("Not when we set them in 1868. The first South African diamond was found only in 1867, and its exports in those first two years came to a few hundred carats."),
    C("So a jewel on a Hungarian countess's wrist connects her, through a Geneva workshop, to mines on other continents. And what makes it go?"),
    PHILIPPE_SAYS("You do, madame, or whoever turns the key. A mechanical watch runs on human energy. Wind it every day, or it stops."),
    C("The traveler says that will change. Watches will run on small batteries, and later on lithium cells charged from an electrical grid, drawing on the same mineral mining as his music players."),
    PHILIPPE_SAYS("So the watch's power will move from the human hand to mines and power networks around the world."),
    C("The man at my door said its form was settled by workshop hands whose names were never written down. So tell me honestly: did the two of you make my watch?"),
    PATEK_SAYS("Well, it is a Patek Philippe, made in Geneva, so naturally..."),
    PHILIPPE_SAYS("Antoine. Be honest with her."),
    PHILIPPE_SAYS("A watch 'made in Geneva' is never made by one person. Our industry has rested on a division of labor since about 1660. Geneva masters focus on finishing."),
    PATEK_SAYS("The blank movements are made in the Jura valleys around us, many of them by farmers doing watch work at home."),
    PHILIPPE_SAYS("The name on the dial belongs to the firm. The work belongs to dozens of unnamed hands."),
    C("Whose hands, mostly?"),
    PHILIPPE_SAYS("More and more, women's. Before the century is out they will be between a third and half of all Swiss watch workers."),
    PATEK_SAYS("And employers often treat them as cheap, compliant labor. The women working at home are paid least of all, often with their children working beside them."),
    PHILIPPE_SAYS("A writer who visited Geneva in 1861 found that most women in the trade earned little more than their keep."),
    C("The traveler named a historian, Cowan, who argues that women's cheaper labor shapes how whole industries change. Your trade depends on women's work while crediting men."),
    C("It is a double erasure. Women are among the first wearers of wristwatches and a large share of their makers, yet the brand histories will celebrate male founders and male buyers."),
    "*Patek clears his throat and studies the glass case.*",
    C("There is worse to come. The traveler spoke of girls who will paint glowing dials."),
    PHILIPPE_SAYS("Glowing?"),
    C("With radium. It glows in the dark, so paint mixed with it lets a watch's numbers and hands be read at night with no light. In the trenches, striking a match to read your watch could draw a sniper's bullet."),
    C("After the war the glowing dials stay popular as a modern novelty. Young women in the United States and Canada will paint them, an estimated 4,000 of them, for about a penny and a half per dial."),
    C("The dials are so tiny that they are told to point their brushes with their lips, and so they swallow radium. Many fall seriously ill. More than 30 will have died by 1927."),
    C("So the war watch that puts the wristwatch on everyone's arm has a glowing dial made at the cost of women's bodies."),
    PHILIPPE_SAYS("Then the story of the watch ought to carry their names, not just ours."),
    C("Tell me, then. Is my watch so fine because of your design? The traveler quoted Pye to the man at my door: 'Design proposes. Workmanship disposes.'"),
    PHILIPPE_SAYS("He is right more than people think. At every step its result depends on a maker's care and skill, and it could be spoiled at any moment."),
    C("Pye calls that the workmanship of risk. Where machines fix the result in advance, he calls it the workmanship of certainty."),
    C("The traveler's cheap quartz watch is the workmanship of certainty, and it keeps better time than mine. So what a luxury buyer pays for is not accuracy but risk: hand-finishing, engraving and gem-setting that skilled hands could have ruined."),
    PATEK_SAYS("Then its quality was decided by the workers, not by us."),
    C("Workers whose names were never recorded. Pye warns that we credit design for qualities that really come from workmanship."),
    C("Last of all: what becomes of it?"),
    PHILIPPE_SAYS("Most early jeweled watches don't survive. Gold is valuable, so old pieces are usually melted down and reused."),
    C("Mine will survive because it was singularized, set apart as special, and eventually collected."),
    PATEK_SAYS("Collected by whom?"),
    C("By your own house, Monsieur. The traveler has seen it: your museum in Geneva, where my watch is number P-49. Your house will own the watch, the sales ledger that records it, and the story told about it, including the claim that it is 'the first Swiss wristwatch.'"),
    C("So its afterlife will be controlled by the very brand that benefits from it."),
    "*Patek looks rather pleased, and then a little less so.*",
    C("For most watches that last, though, the afterlife is a family, as I told my friend at the table: a grandparent's watch living on a grandchild's wrist."),
    PHILIPPE_SAYS("That depends on maintenance: cleaning, oiling, repair. Our house will pledge to service, repair or restore any watch it has made since 1839, however old."),
    C("Then the watchmakers who keep old watches alive are another invisible cast, working long after the sale."),
    C("And the traveler's smartwatches are where the gap grows widest. A 150-year-old mechanical watch can still be repaired and handed down. A five-year-old smartwatch, with a sealed battery and outdated software, usually becomes electronic waste."),
    PHILIPPE_SAYS("So who maintains a watch, and whether it can be maintained at all, becomes a mark of status."),
    C("And ten thousand years from now?"),
    PHILIPPE_SAYS("The gold case and the diamonds would survive. The steel mainspring would rust away, and the enamel might crack."),
    PATEK_SAYS("An archaeologist who found it might see only a gold and diamond bracelet."),
    C("So in the end what remains looks like jewelry, not a watch. Which brings us back to the little one's question: what is this thing?"),
    C("Behind your two famous names stand miners, home workers, women paid little, poisoned dial painters, and the repairers who keep it running."),
    PHILIPPE_SAYS("And what happens after use depends on how a watch was made. Watches of certainty, mass-produced, are thrown away when the battery dies or the software ages."),
    PHILIPPE_SAYS("Watches of risk, where skilled hands could have spoiled the result at any step, are cleaned, repaired and cared for so they can be handed down."),
    C("So a watch's worth comes less from how well it tells time than from the human risk and care built into it, and from the care, money and meaning people go on investing in it."),
  ],
};
