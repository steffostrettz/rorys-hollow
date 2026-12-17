const { defineConfig, devices } = require('@playwright/test');
module.exports = defineConfig({
 testDir: './tests', timeout: 30000, retries: 0,
 reporter: [['list'], ['html', {open:'never'}]],
 use: {baseURL:'http://127.0.0.1:8000', screenshot:'only-on-failure', trace:'retain-on-failure'},
 webServer:{command:'python3 -m http.server 8000 --bind 127.0.0.1',url:'http://127.0.0.1:8000',reuseExistingServer:!process.env.CI},
 projects:[{name:'desktop',use:{...devices['Desktop Chrome']}},{name:'iphone',use:{...devices['iPhone 13']}},{name:'android',use:{...devices['Pixel 7']}}]
});