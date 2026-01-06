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

  // We set the page content as the generated html by handlebars
  await page.setContent(html, {
    waitUntil: 'networkidle0', // wait for page to load completely
  });

  return new Promise((resolve, reject) => {
    page.pdf(options).then(async (data) => {
      await browser.close();
      resolve(Buffer.from(Object.values(data)));
    })
      .catch(err => {
        console.error(err);
        reject(err);
      });
  });
}