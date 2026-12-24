// German text for LESSONS, same order. Positions and dice live in lessons.js only.
const LESSONS_DE=[
{t:'So funktioniert das Spiel',s:'Die Regeln in zwei Minuten',h:`
<p>Du spielst Orange. Deine Steine laufen von Punkt 24 hinunter in dein Heimfeld, die Punkte 6 bis 1 unten rechts. Dunkel läuft in die Gegenrichtung.</p>
<ul><li><b>Jeder Würfel ist ein Zug.</b> Bei 6-3 ziehst du einen Stein 6 und einen anderen 3 Felder weit, oder einen Stein beides. Ein Pasch wird viermal gespielt. Wenn es geht, musst du beide Zahlen nutzen.</li>
<li><b>Zwei oder mehr Steine besetzen einen Punkt.</b> Die andere Seite darf dort nicht landen.</li>
<li><b>Ein einzelner Stein heißt Blot.</b> Wird er geschlagen, kommt er auf die Bar in der Mitte und fängt ganz hinten wieder an. Wer einen Stein auf der Bar hat, muss ihn erst zurück ins Spiel bringen.</li>
<li><b>Auswürfeln.</b> Sind alle 15 Steine im Heimfeld, darfst du sie vom Brett nehmen. Wer zuerst alle draußen hat, gewinnt.</li>
<li><b>Gammon.</b> Gewinnst du, bevor die andere Seite einen einzigen Stein draußen hat, zählt es doppelt.</li></ul>
<p>Die Zahl neben den Namen, in Pips, ist die Strecke, die noch fehlt. Wer weniger hat, liegt im Rennen vorn.</p>`},
{t:'Die fünf goldenen Eröffnungen',s:'3-1, 4-2, 6-1, 5-3 und 6-5',h:`
<p>Für jeden ersten Wurf ist der beste Zug gut erforscht. Lerne diese fünf zuerst: Sie kommen oft vor und bringen am meisten.</p>
<table><tr><th>Wurf</th><th>Zug</th><th>Warum</th></tr>
<tr><td>3-1</td><td>8/5 6/5</td><td>Dein 5er-Punkt. Der beste erste Wurf überhaupt</td></tr>
<tr><td>4-2</td><td>8/4 6/4</td><td>Dein 4er-Punkt, fast genauso gut</td></tr>
<tr><td>6-1</td><td>13/7 8/7</td><td>Der Bar-Punkt. Blockt Sechsen</td></tr>
<tr><td>5-3</td><td>8/3 6/3</td><td>Dein 3er-Punkt, auch noch nützlich</td></tr>
<tr><td>6-5</td><td>24/13</td><td>„Lover’s Leap“: Ein hinterer Stein läuft in Sicherheit</td></tr></table>
<p>Züge schreibt man als von/nach: 8/5 heißt, ein Stein zieht von Punkt 8 auf Punkt 5.</p>`},
{t:'Die anderen zehn Eröffnungen',s:'Eine Tabelle zum Nachschlagen',h:`
<p>Mit diesen Würfen besetzt du nicht gleich einen guten Punkt. Die übliche Idee: einen Stein von Punkt 13 als Baustein herunterholen, mit einem hinteren Stein vorrücken oder beides.</p>
<table><tr><th>Wurf</th><th>Ein solider Zug</th></tr>
<tr><td>2-1</td><td>13/11 24/23</td></tr><tr><td>3-2</td><td>24/21 13/11</td></tr><tr><td>4-1</td><td>24/23 13/9</td></tr><tr><td>4-3</td><td>24/20 13/10</td></tr><tr><td>5-1</td><td>24/23 13/8</td></tr><tr><td>5-2</td><td>13/11 13/8</td></tr><tr><td>5-4</td><td>24/20 13/8</td></tr><tr><td>6-2</td><td>24/18 13/11</td></tr><tr><td>6-3</td><td>24/18 13/10</td></tr><tr><td>6-4</td><td>24/14, 24/18 13/9 oder 8/2 6/2</td></tr></table>
<p>Oft gibt es einen zweiten, genauso guten Zug. Keine Sorge also, wenn die Zugbewertung einen anderen vorzieht.</p>`},
{t:'Treffer zählen',s:'Wie riskant ist dieser Blot wirklich?',h:`
<p>Es gibt 36 mögliche Würfe. Zähle, wie viele dich treffen, bevor du einen Blot stehen lässt. Die Tabelle gilt, wenn nichts im Weg steht:</p>
<table><tr><th>Abstand</th><th>Treffer</th><th>Abstand</th><th>Treffer</th></tr>
<tr><td>1</td><td>11</td><td>7</td><td>6</td></tr><tr><td>2</td><td>12</td><td>8</td><td>6</td></tr><tr><td>3</td><td>14</td><td>9</td><td>5</td></tr><tr><td>4</td><td>15</td><td>10</td><td>3</td></tr><tr><td>5</td><td>15</td><td>11</td><td>2</td></tr><tr><td>6</td><td>17</td><td>12</td><td>3</td></tr></table>
<ul><li><b>Sechs oder näher</b> ist ein direkter Schuss: Etwa ein Drittel bis die Hälfte aller Würfe trifft.</li>
<li><b>Ab sieben</b> braucht es beide Würfel: höchstens 1 von 6 Würfen.</li>
<li>Musst du in Reichweite stehen, ist näher sicherer.</li></ul>
<p>Im Bild steht dein Blot auf Punkt 3 zwei Felder vor den dunklen Steinen auf deinem Punkt 1. Rund 12 Würfe treffen ihn also.</p>
<p>Am meisten schmerzt ein Treffer auf deiner eigenen Seite, denn dieser Stein ist schon weit gelaufen. Ein Blot tief im Heimfeld des Bots verliert fast nichts.</p>`},
{t:'Schlagen, wenn es wehtut',s:'Der Gegenseite einen halben Wurf nehmen',h:`
<p>Ein Treffer bewirkt zweierlei: Ein Stein muss zurück, und die andere Seite verbraucht einen Teil ihres nächsten Wurfs, um von der Bar hereinzukommen. Diesen verlorenen halben Wurf nennt man Tempo.</p>
<p>Hier hat Dunkel einen Blot auf den eigenen 5er-Punkt gestellt (deine 20) und will ihn im nächsten Zug decken. Mit 4-2 könntest du per 8/4 6/4 einen schönen Heimpunkt besetzen, aber Schlagen ist stärker. Es durchkreuzt den Plan, bevor er aufgeht.</p>
<p>Faustregel: Wenn du zwischen zwei Zügen schwankst, sieh dir zuerst den an, der schlägt.</p>`},
{t:'Bau eine Mauer',s:'Sechs am Stück kann niemand überspringen',h:`
<p>Besetzte Punkte nebeneinander heißen Prime. Der weiteste einzelne Schritt ist eine 6. Hinter sechs Punkten am Stück sitzt ein Stein also fest, bis du aufmachst. Schon vier oder fünf am Stück sind schmerzhaft.</p>
<ul><li>Blockaden wirken am besten direkt vor den Steinen, die du einsperren willst.</li>
<li>Sechs Punkte mit Lücken sind viel weniger wert als sechs am Stück.</li>
<li>Bring freie Steine bis auf sechs Pips an die Lücke heran, damit viele Würfe sie schließen.</li></ul>
<p>Im Bild hältst du fünf am Stück, 4 bis 8. Schaffst du den letzten?</p>`},
{t:'Hol dir einen Anker',s:'Deine Lebensversicherung',h:`
<p>Zwei Steine auf demselben Punkt im Heimfeld des Bots sind ein Anker. Von der Bar kannst du immer dort landen, also kann dich niemand aussperren, und du darfst anderswo mehr riskieren.</p>
<p>Am besten ist Punkt 20, der 5er-Punkt von Dunkel. Auch 21 und 18 sind gut. Die 24, wo du anfängst, ist am schwächsten.</p>
<p>Beweg deine hinteren Steine früh. Stehen die Blockaden des Bots erst einmal, ist es zu spät.</p>`},
{t:'Nicht stapeln',s:'Freie Steine gehören verteilt',h:`
<p>Sieben Steine auf einem Punkt leisten so viel wie zwei. Ideal sind drei auf deinen wichtigen Punkten: zwei halten ihn, einer ist frei für den nächsten.</p>
<ul><li><b>Bausteine:</b> freie Steine, höchstens sechs Pips vor einem Punkt, den du willst. Zwei Bausteine in verschiedenen Abständen geben dir viel mehr passende Würfe.</li>
<li><b>Vorlegen:</b> Stell einen einzelnen Stein auf den gewünschten Punkt und deck ihn im nächsten Zug. Mutig, und am besten, wenn das Heimfeld des Bots schwach ist und ein Treffer weniger kostet.</li>
<li><b>Begrab keine Steine</b> früh auf deinen Punkten 1 und 2. Dort sind sie aus dem Spiel.</li></ul>`},
{t:'Fies: Zahlen verdoppeln',s:'Der Bot soll denselben Wurf zweimal brauchen',h:`
<p>Wenn du etwas offen lassen musst, schau, welche Zahlen der Bot ohnehin braucht. Will er eine 4 für einen guten Punkt und eine 4, um dich zu treffen, geht mit einem Wurf nicht beides. Das heißt Duplikation und macht riskante Stellungen kostenlos sicherer.</p>
<p>Für dich gilt das Gegenteil: Stell deine Steine so, dass verschiedene Zahlen für Verschiedenes gut sind. Wenn Dreien einen Punkt besetzen, Fünfen entkommen und Sechsen schlagen, hilft fast jeder Wurf. Das heißt Diversifikation.</p>
<p>Gute Gewohnheit: Frag dich vor dem Tippen auf „Fertig“, über welche Würfe sich der Bot freuen würde. Ist es immer dieselbe Zahl, hast du es gut gemacht.</p>`},
{t:'Wissen, wer vorn liegt',s:'Rennen bei Vorsprung, warten bei Rückstand',h:`
<p>Vergleich die Pips neben den Namen. Sie bestimmen deinen Plan.</p>
<ul><li><b>Klar vorn:</b> Komm an der anderen Seite vorbei und mach ein reines Rennen daraus. Meide Kontakt.</li>
<li><b>Klar hinten:</b> Mach das Gegenteil. Halte einen Anker oder einen Punkt, an dem der Bot vorbeimuss, und warte auf deinen Schuss. Wegrennen verliert nur schneller.</li>
<li><b>Sicher oder mutig?</b> Sei mutiger, wenn du einen Anker hast und das gegnerische Heimfeld schwach ist. Spiel sicher, wenn es stark ist.</li></ul>
<p>Im Bild führst du mit 103 zu 120. Deine letzten zwei Steine müssen noch vorbei.</p>`},
{t:'Von hinten abräumen',s:'Steine heimbringen unter Beschuss',h:`
<p>Hat der Bot noch Steine auf deinem Punkt 1 oder auf der Bar, kann ein Treffer dich ein gewonnenes Spiel kosten. Deshalb:</p>
<ul><li>Räum zuerst deinen höchsten Punkt ab und lass keine Lücken zurück.</li>
<li>Halte eine gerade Zahl von Steinen auf deinen zwei höchsten Punkten. Aus einer ungeraden wird leicht ein Blot.</li>
<li>Sicherheit geht vor Tempo. Ein Stein weniger draußen macht selten etwas aus, ein Treffer schon.</li></ul>
<p>Finde im Bild die 5-1, die nichts zum Schlagen übrig lässt.</p>`},
{t:'Auswürfeln ohne Verschwendung',s:'Das letzte Dutzend Würfe',h:`
<p>Ohne Kontakt zählt nur noch Tempo.</p>
<ul><li><b>Beim Heimkommen:</b> Bring jeden Stein nur knapp hinein, auf die Punkte 6, 5 und 4. Tiefer zu ziehen verschwendet Pips.</li>
<li><b>Nimm einen Stein heraus,</b> wann immer du kannst. Das ist fast immer richtig.</li>
<li><b>Geht das nicht,</b> besetz einen leeren Punkt. Bei verteilten Steinen gehen weniger Zahlen ins Leere.</li>
<li><b>Zahl zu groß?</b> Steht auf diesem Punkt und darüber nichts, nimmt sie deinen höchsten Stein heraus.</li></ul>
<p>Hier bringt eine 3 nichts heraus, weil Punkt 3 leer ist und höhere Punkte nicht. 6/3 schließt die Lücke.</p>`},
{t:'Wenn du am echten Brett spielst',s:'Der Dopplerwürfel, kurz erklärt',h:`
<p>Diese App spielt einzelne Partien ohne Dopplerwürfel, aber am echten Tisch wirst du ihm begegnen.</p>
<p>Wer am Zug ist, darf vor dem Würfeln anbieten, den Einsatz zu verdoppeln. Die andere Seite gibt auf und zahlt den bisherigen Einsatz, oder sie nimmt an. Dann gehört ihr der Würfel, und nur sie darf als Nächste verdoppeln.</p>
<ul><li><b>Nimm an, wenn du mindestens etwa 1 von 4 Partien gewinnst.</b> Ablehnen kostet sicher 1 Punkt. Annehmen kostet 2, wenn du verlierst, und bringt 2, wenn du gewinnst. Das gleicht sich bei 25 % aus.</li>
<li><b>Verdopple,</b> wenn du klar vorn liegst und der nächste Schlagabtausch alles entscheiden könnte.</li>
<li><b>Achte auf Gammons.</b> Droht dir eine doppelte Niederlage, brauchst du mehr als 25 %.</li></ul>
<p>Gute Übung: Schätz deine Gewinnchance und tipp dann nach deinem Zug auf die Bewertung, um die echte Zahl zu sehen.</p>`}
];
if(typeof module!=='undefined')module.exports=LESSONS_DE;
