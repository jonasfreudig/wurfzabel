# Wurfzabel

Backgammonspiel im Browser: gegen Bots in verschiedenen Schwierigkeiten oooder zu zweit, jeder am eigenen Handy :) 

Spielen: https://jonasfreudig.github.io/wurfzabel/

Wurfzabel ist der mittelalterliche Name für diese Familie von Brettspielen!

Reines HTML, CSS und JavaScript ohne Build-Schritt. Für die Partien zu zweit (`link.js`) werden öffentliche MQTT-Server genutzt.

Ergebnisse der Partien zu zweit sammelt eine wöchentliche GitHub Action (`tools/collect.mjs`) in [`records.csv`](records.csv).
