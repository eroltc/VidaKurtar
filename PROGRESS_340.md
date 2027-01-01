# 3.4.0 progress (Takım Düellosu 2v2)
- server340/hk_api.py = live 3.3.0 + team340.py block: /duel/team/{state,invite,answer,cancel,queue,disband,sync,leave}; data hk_team.json (per-uid team W/L/D); leaderboard: win +3 each, draw +1, pair cap 3/day per 4-player set; d_busy also true in team match; gc + xflush hooks
- client: www/team.js + team.css (entry card in Online>Players, lobby, teammate invite, 4-split match, results), game3.js duel.quad (own board bottom-left), duel.js VER 3.4.0, gradle vc44/3.4.0
- tests: test340.mjs tr/en (4 browsers, 127.0.0.1 only, NONLOCAL 0, ERRS []); feat_d.mjs regression pass on server340
- shots340/side-*.png (TR|EN)
- APK VidaKurtar-3.4.0-0628f957.apk -> /var/www/dl (sha verified). NOT published.
- server: staged /opt/hk-api/hk_api.py.staged340, backup hk_api.py.bak-pre340-*; live NOT replaced.
- Next on 'Yayınla': cp staged340 -> hk_api.py, restart hk-api, then GitHub apk + version.json vc44 (force:true, notes/notes_en) + latest.apk
- PUBLISHED 3.4.0 11:38-11:45 (server staged340 live, bak-pre340-20261020-082247 UTC), GitHub apk+version.json vc44+latest
