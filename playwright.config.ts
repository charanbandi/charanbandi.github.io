import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir:'./browser',
  workers:2,
  timeout:35000,
  reporter:'list',
  use: {
    baseURL:process.env.SITE || 'http://127.0.0.1:44185',
    browserName:'chromium', channel:'chrome',
    launchOptions:{args:['--enable-unsafe-swiftshader','--use-angle=swiftshader',...(process.env.TEST_IP?['--host-resolver-rules=MAP charanbandi.dev '+process.env.TEST_IP]:[])]},
    viewport:{width:1440,height:900},
    screenshot:'only-on-failure',
  },
})
