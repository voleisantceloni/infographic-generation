import puppeteer from 'puppeteer';

export async function render(html, options, callback) {
  // we are using headless mode
  let args = [
    '--no-sandbox',
    '--disable-setuid-sandbox',
  ];
  if (options.args) {
    args = options.args;
    delete options.args;
  }

  const browser = await puppeteer.launch({
    args: args
  });
  const page = await browser.newPage();

  await page.setContent(html, {
    waitUntil: 'networkidle0', // wait for page to load completely
  });

  const imageBuffer = await page.screenshot(options.screenshot)

  await browser.close();

  return imageBuffer;
}