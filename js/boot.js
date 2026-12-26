// The stills and films remain accessible if a 3D module fails to load.
import * as extras from './extras.js';
import { firstLang, setLang, page, T } from './lang.js';

import('./app.js').catch(async error => {
  console.error(error);
  if (document.getElementById('groups').childElementCount) return;
  await setLang(firstLang());
  page();
  extras.start({});
  extras.words();
  document.getElementById('loadp').hidden = true;
  document.getElementById('loadh').textContent = T('The model could not start');
  document.getElementById('loadt').textContent = T('Something went wrong while building this model. Reload the page to try again.');
  extras.instead();
});
