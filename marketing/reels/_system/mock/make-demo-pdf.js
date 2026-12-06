// Builds demo-upload/Arjun_Mehta_Resume.pdf: a plain demo resume used for the "upload" step.
const { chromium } = require('playwright');
const path = require('path');
const html = `<html><body style="font-family: Arial; font-size: 12pt; margin: 40px">
<h1 style="margin:0">Arjun Mehta</h1>
<div>Data Analyst</div>
<div>arjun.mehta@email.com | (555) 987-6543 | Bengaluru, India | linkedin.com/in/arjunmehta</div>
<h2>Summary</h2><p>Data analyst with 4 years of experience turning messy data into clear dashboards and decisions.</p>
<h2>Experience</h2>
<p><b>Data Analyst, Brightline Analytics</b> | Bengaluru | Jan 2023 – Present</p>
<ul><li>Built 12 self-serve dashboards used by 200+ people across sales and finance</li>
<li>Cut weekly reporting time from 6 hours to 30 minutes with automated SQL pipelines</li></ul>
<p><b>Junior Analyst, Northstar Retail</b> | Pune | Jun 2021 – Dec 2022</p>
<ul><li>Analysed sales data for 40 stores and flagged $1.2M in inventory savings</li></ul>
<h2>Education</h2>
<p><b>B.Sc. Statistics, University of Pune</b> | 2017 – 2021</p>
<h2>Skills</h2><p>SQL, Python, Excel, Power BI, Tableau, Statistics</p>
</body></html>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.setContent(html);
  require('fs').mkdirSync(path.join(__dirname, 'demo-upload'), { recursive: true });
  await p.pdf({ path: path.join(__dirname, 'demo-upload', 'Arjun_Mehta_Resume.pdf'), format: 'A4' });
  await b.close();
})();
