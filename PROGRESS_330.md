# 3.3.0 progress
- backups: www_v320_backup, server330/hk_api.live.py (=live 3.2.0)
- (a) server330/hk_api.py: /duel/live, /duel/watch, viewers in m_view, /duel/cloud/{code,push,peek,restore} (hk_cloud.json, 5 fails/10min per uid+ip)
- (b) live: duel.js watch module (+#watch in index.html, css in duel.css, back in menu.js); players see 👁 count (#dView)
- (c) cloud: www/cloud.js (new), index.html overlays clOv/clRegenOv, extra.js profile card + avU avatar, duel.js avU, i18n entries
- (d) tests feat_d.mjs TR+EN pass; shots330/side-*.png
- (e) live row relayout; build 3.3.0 vc43 started
- (f) APK VidaKurtar-3.3.0-8ffaed90.apk uploaded, sha verified. NOT deployed/published. Next: Erol 'Yayınla' -> deploy server330/hk_api.py + version.json vc43
- PUBLISHED 3.3.0: server 09:40 (bak-20261020-064028 UTC), version.json 09:42, latest.apk replaced; admin-follows-cloud server patch deployed 09:43 (bak-20261020-064334 UTC)
