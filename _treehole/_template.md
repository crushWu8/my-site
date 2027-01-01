---
title: 标题
title_en: The title in English
whisper: 卡片上显示的一句话
whisper_en: The line shown on the card, in English
image: /image/treehole/some-name.jpg
image_alt: What the picture shows
music:
  title: Song
  by: Musician
  file: /assets/audio/some-song.mp3
  credit: The credit line the licence asks for
---

<div class="zh" lang="zh-CN" markdown="1">

中文正文。

</div>

<div class="en" lang="en" markdown="1">

The English version.

</div>

Copy this file to _treehole/YYYY-MM-DD-some-name.md (for example 2026-12-22-late-night.md) and replace the words.
The date comes from the file name. Markdown works here the same way it does in posts.

Only the title is required. For an entry in one language, delete title_en, whisper_en and both <div> wrappers, and just write.
Pictures are 3:2 (960 x 640) in image/treehole/. Without one, the card shows the whisper on its own.
music is optional. The file is served from this site, so only use recordings whose licence allows that (public domain, CC0, CC BY with its credit line).

This template is never published: Jekyll skips files whose names start with an underscore.
