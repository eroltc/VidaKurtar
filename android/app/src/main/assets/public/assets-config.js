// Hayvanları Kurtar — swappable menu assets (change only these paths to replace art/music).
// Background video is an "extended stage" 2272x1280: original 16:9 frame (1920x1080) sits at x=176,y=160;
// edges are stretched copies so any screen ratio is filled. Hot-zones/live text positions are in style.css (#bPlay, #rekor ...).
window.HK_ASSETS={
  menuVideo:'',
  menuPoster:'media/menu3_bg.webp',
  menuMusic:'audio/menu_music.m4a',
  gameMusic:'audio/game_music.m4a',
  // menu mode barrels (Erol's art, chroma-keyed); x/y/w/h = image box + tap area in stage px (registered from menu_buttons_ref.jpg)
  endlessBtn:{img:'media/menu_sonsuz.webp',x:296,y:858,w:570,h:213},
  adventureBtn:{img:'media/menu_macera.webp',x:325,y:1053,w:547,h:190},
  musicBtn:'media/menu_music.webp'
};
