const { defineConfig, devices } = require('@playwright/test');
module.exports = defineConfig({
 testDir: './tests', testMatch:'birthday-production.spec.js', timeout: 45000, retries: 0,
 fullyParallel:true, workers:2,
 reporter:[['list'],['html',{open:'never'}]],
 use:{baseURL:'https://steffostrettz.github.io/rorys-hollow/',timezoneId:'Europe/London',screenshot:'only-on-failure',trace:'off',hasTouch:true,isMobile:true},
 projects:[{name:'iphone-13-webkit',use:{...devices['iPhone 13'],browserName:'webkit'}},{name:'pixel-7-chromium',use:{...devices['Pixel 7'],browserName:'chromium'}}]
});