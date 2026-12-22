import {chromium} from '/opt/npm-tools/node_modules/playwright/index.mjs';
export const browser=()=>chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
