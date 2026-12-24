// pos: point -> checkers (negative = bot), seen from the player. show: arrows [from, to]. The answer to every dice position is checked in test.js.
const START_POS={24:2,13:5,8:3,6:5,1:-2,12:-5,17:-3,19:-5};
const LESSONS=[
{t:'How the game works',s:'The rules in two minutes',pos:START_POS,show:[[24,14],[13,6]],h:`
<p>You are orange. Your checkers travel from the 24 point down to your home board, points 6 to 1 at the bottom right. Purple goes the other way.</p>
<ul><li><b>Each die is one move.</b> With 6-3 you move one checker 6 and another 3, or one checker both. Doubles are played four times. You must use both numbers whenever you can.</li>
<li><b>Two or more checkers make a point.</b> The other side cannot land there.</li>
<li><b>A single checker is a blot.</b> If it gets hit it goes to the bar in the middle and starts again from the far end. Nobody on the bar may move anything else until they are back in.</li>
<li><b>Bearing off.</b> Once all 15 of your checkers are home you may take them off. First to clear all 15 wins.</li>
<li><b>Gammon.</b> Winning before the other side has taken off a single checker counts double.</li></ul>
<p>The pip count is the total distance left to go. The lower number is ahead in the race.</p>`},
{t:'The five golden opening rolls',s:'3-1, 4-2, 6-1, 5-3 and 6-5',pos:START_POS,show:[[8,5],[6,5]],dice:[3,1],h:`
<p>Every opening roll has a well-studied best play. Learn these five first, because they come up often and are worth the most.</p>
<table><tr><th>Roll</th><th>Play</th><th>Why</th></tr>
<tr><td>3-1</td><td>8/5 6/5</td><td>Your 5 point. The best opening roll there is</td></tr>
<tr><td>4-2</td><td>8/4 6/4</td><td>Your 4 point, nearly as good</td></tr>
<tr><td>6-1</td><td>13/7 8/7</td><td>The bar point. Blocks sixes</td></tr>
<tr><td>5-3</td><td>8/3 6/3</td><td>Your 3 point, still useful</td></tr>
<tr><td>6-5</td><td>24/13</td><td>"Lover's leap": one back checker runs to safety</td></tr></table>
<p>Moves are written from/to, so 8/5 means a checker goes from the 8 point to the 5 point.</p>`},
{t:'The other ten openings',s:'A table to come back to',pos:START_POS,show:[[24,20],[13,10]],dice:[4,3],h:`
<p>These rolls do not make a good point at once. The usual idea: bring a checker down from the 13 point as a builder, or step up with a back checker, or do both.</p>
<table><tr><th>Roll</th><th>A sound play</th></tr>
<tr><td>2-1</td><td>13/11 24/23</td></tr><tr><td>3-2</td><td>24/21 13/11</td></tr><tr><td>4-1</td><td>24/23 13/9</td></tr><tr><td>4-3</td><td>24/20 13/10</td></tr><tr><td>5-1</td><td>24/23 13/8</td></tr><tr><td>5-2</td><td>13/11 13/8</td></tr><tr><td>5-4</td><td>24/20 13/8</td></tr><tr><td>6-2</td><td>24/18 13/11</td></tr><tr><td>6-3</td><td>24/18 13/10</td></tr><tr><td>6-4</td><td>24/14, 24/18 13/9 or 8/2 6/2</td></tr></table>
<p>Several have a second play that is just as good, so do not worry if the move rating prefers another one.</p>`},
{t:'Count the shots',s:'How risky is that blot, really?',pos:{24:2,13:4,8:4,6:4,3:1,1:-2,12:-5,17:-3,19:-5},h:`
<p>There are 36 possible rolls. Count how many hit you before you leave a blot. This table assumes nothing is in the way:</p>
<table><tr><th>Distance</th><th>Rolls that hit</th><th>Distance</th><th>Rolls that hit</th></tr>
<tr><td>1</td><td>11</td><td>7</td><td>6</td></tr><tr><td>2</td><td>12</td><td>8</td><td>6</td></tr><tr><td>3</td><td>14</td><td>9</td><td>5</td></tr><tr><td>4</td><td>15</td><td>10</td><td>3</td></tr><tr><td>5</td><td>15</td><td>11</td><td>2</td></tr><tr><td>6</td><td>17</td><td>12</td><td>3</td></tr></table>
<ul><li><b>Six or closer</b> is a direct shot: roughly a third to a half of all rolls hit.</li>
<li><b>Seven or more</b> needs both dice: at most 1 in 6.</li>
<li>If you must be within six, closer is safer.</li></ul>
<p>In the diagram your blot on the 3 point is two away from the purple checkers on your 1 point, so about 12 rolls hit it.</p>
<p>Being hit early in the game on your own side of the board hurts most, because that checker has already travelled far. A blot deep in the bot's home loses almost nothing.</p>`},
{t:'Hit when it hurts',s:'Taking away half a roll',pos:{24:2,13:5,8:3,6:5,19:-4,20:-1,17:-3,12:-4,14:-1,1:-2},show:[[24,20]],dice:[4,2],h:`
<p>A hit does two things. It sends a checker back, and the other side has to spend part of its next roll coming in from the bar. That lost half-roll is called tempo.</p>
<p>Here purple has put a blot on its own 5 point (your 20) and wants to cover it next turn. Your 4-2 could make a nice home point with 8/4 6/4, but hitting is stronger. It breaks up purple's plan before it happens.</p>
<p>Rule of thumb: when you cannot decide between two moves, look at the one that hits first.</p>`},
{t:'Build a wall',s:'Six in a row cannot be jumped',pos:{4:2,5:2,6:2,7:2,8:2,10:1,13:4,3:-2,12:-3,17:-3,19:-4,20:-3},dice:[4,1],h:`
<p>Points next to each other form a prime. The longest single step is a 6, so a checker behind six points in a row is stuck until you open up. Four or five in a row is already painful.</p>
<ul><li>Blocks work best directly in front of the checkers you want to trap.</li>
<li>Six points with gaps are worth much less than six in a row.</li>
<li>Bring spare checkers within six pips of the gap, so many rolls fill it.</li></ul>
<p>In the diagram you hold five in a row, 4 to 8. Can you finish the job?</p>`},
{t:'Get an anchor',s:'Your insurance policy',pos:{24:1,21:1,13:5,8:3,6:5,19:-4,17:-3,12:-4,15:-1,14:-1,1:-2},dice:[4,1],h:`
<p>Two checkers on the same point in the bot's home are an anchor. You always have a place to land from the bar, so you can never be shut out, and you can take more risks elsewhere.</p>
<p>The best is the 20 point, purple's own 5 point. The 21 and the 18 are good too. The 24, where you start, is the weakest.</p>
<p>Move your back checkers early. Once the bot has built its blocks it is too late.</p>`},
{t:'Do not stack',s:'Spare checkers want to be spread out',pos:{24:2,13:3,8:3,6:7,1:-2,12:-5,17:-3,19:-5},h:`
<p>Seven checkers on one point do the work of two. Try to have three on your important points: two to hold it, one spare to make the next.</p>
<ul><li><b>Builders:</b> a spare checker within six pips of a point you want. Two builders at different distances give you many more rolls that make the point.</li>
<li><b>Slotting:</b> put a single checker on the point you want and cover it next turn. Bold, and best when the bot has a weak home board, so that being hit costs less.</li>
<li><b>Do not bury checkers</b> on your 1 and 2 points early on. They are out of play there.</li></ul>`},
{t:'Sneaky: duplicate their numbers',s:'Make the bot need the same roll twice',h:`
<p>When you have to leave something open, look at which numbers the bot already needs. If it wants a 4 to make a good point and a 4 to hit you, one roll cannot do everything. That is duplication, and it makes risky positions safer for free.</p>
<p>The reverse holds for you: arrange your checkers so that different numbers are good for different things. If 3s make a point, 5s escape and 6s hit, almost every roll helps. That is diversification.</p>
<p>Habit to build: before you tap Done, ask yourself which rolls the bot would love. If they are all the same number, you did well.</p>`},
{t:'Know who is ahead',s:'Race when you lead, wait when you trail',pos:{14:2,8:3,6:4,5:3,4:3,12:-3,16:-2,17:-3,19:-4,20:-3},dice:[6,5],h:`
<p>Compare the pip counts next to the names. They decide your plan.</p>
<ul><li><b>Clearly ahead:</b> get past the other side and turn it into a pure race. Avoid contact.</li>
<li><b>Clearly behind:</b> do the opposite. Keep an anchor or hold a point it has to pass, and wait for a shot. Running only loses faster.</li>
<li><b>Safe or bold?</b> Be bolder when you hold an anchor and when its home board is weak. Play safe when its home board is strong.</li></ul>
<p>In the diagram you lead 103 to 120. Your last two checkers still have to get by.</p>`},
{t:'Clear from the back',s:'Bringing checkers home under fire',pos:{6:2,5:3,4:3,3:2,2:2,1:-2,19:-3,20:-3,21:-3,22:-2,23:-2},dice:[5,1],h:`
<p>If the bot still has checkers on your 1 point or on the bar, one hit can cost you a won game. So:</p>
<ul><li>Clear your highest point first, and leave no gaps behind.</li>
<li>Keep an even number of checkers on your two highest points. An odd one tends to become a blot.</li>
<li>Safety beats speed. Taking one checker fewer off rarely matters, being hit does.</li></ul>
<p>In the diagram, find the 5-1 that leaves nothing to hit.</p>`},
{t:'Bear off without waste',s:'The last dozen rolls',pos:{6:2,5:2,4:1,2:1,1:1,19:-2,20:-2,22:-1,23:-2},h:`
<p>With no contact left, only speed counts.</p>
<ul><li><b>On the way in,</b> bring each checker just inside, to the 6, 5 and 4 points. Moving deeper wastes pips.</li>
<li><b>Take a checker off</b> whenever you can. It is nearly always right.</li>
<li><b>If you cannot,</b> fill an empty point. Spread-out checkers mean fewer numbers miss.</li>
<li><b>A number too big?</b> If nothing stands on that point or higher, it takes off your highest checker.</li></ul>
<p>Here a 3 takes nothing off, because the 3 point is empty and higher points are not. Moving 6/3 fills the gap.</p>`},
{t:'When you play people',s:'The doubling cube, in short',h:`
<p>This app plays single games without the cube, but you will meet it at a real table.</p>
<p>Before rolling, a player may offer to double the stakes. The other side either gives up and pays the current stake, or accepts and then owns the cube, meaning only they may double next.</p>
<ul><li><b>Accept if you win at least about 1 game in 4.</b> Refusing costs 1 point for certain. Accepting costs 2 when you lose and gains 2 when you win, which breaks even at 25%.</li>
<li><b>Double</b> when you are clearly ahead and the next exchange could end things.</li>
<li><b>Watch for gammons.</b> If you risk losing double, you need more than 25%.</li></ul>
<p>Good practice: guess your chance to win, then tap the rating after your move to see the real number.</p>`}
];
if(typeof module!=='undefined')module.exports=LESSONS;
