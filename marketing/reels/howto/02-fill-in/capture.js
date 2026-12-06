// Records real footage for How-to Part 2 (filling in the resume). See ../../_system/capture-lib.js
const path = require('path');
const { start } = require('../../_system/capture-lib.js');

(async () => {
  const C = await start(path.join(__dirname, 'assets'));
  const p = C.page;
  const ph = (t) => p.getByPlaceholder(t, { exact: true });
  const btn = (name) => p.getByRole('button', { name, exact: true });
  const top = async (loc) => { await C.scrollTo(loc.first(), 110); };

  await C.goto('/');
  await p.locator('button[aria-label*="ismiss"]').first().click().catch(() => {});
  // start from an empty resume
  await p.locator('button[title="More"]').click();
  await p.locator('button', { hasText: /^\s*Clear all/ }).first().click();
  await btn('Clear all').last().click(); await p.waitForTimeout(600);
  await p.evaluate(() => window.scrollTo(0, 0));

  // 1. Personal details
  await top(p.getByText('Personal details', { exact: true }));
  await C.typeFrames(ph('Jordan Lee'), 'Priya Sharma', 'name');
  await C.typeFrames(ph('Software Engineer'), 'Product Designer', 'title');
  await ph('jordan.lee@email.com').fill('priya.sharma@email.com');
  await ph('(555) 123-4567').fill('(555) 246-8100');
  await ph('Austin, TX').first().fill('Mumbai, India');
  await ph('linkedin.com/in/jordanlee').fill('linkedin.com/in/priyasharma');
  await C.typeFrames(p.getByPlaceholder(/2-3 sentences/), 'Product designer who turns research into simple, useful products.', 'summary');
  await C.shot('personal_done');

  // 2. Experience
  await top(btn('Experience'));
  await C.box('hExp', btn('Experience').first());
  await C.box('addRole', btn('Add role'));
  await C.shot('exp_before');
  await btn('Add role').click(); await p.waitForTimeout(300);
  await top(btn('Experience'));
  await C.shot('exp_added');
  await C.typeFrames(ph('Northwind Technologies'), 'Lumen Labs', 'company');
  await ph('Senior Software Engineer').first().fill('Product Designer');
  await p.getByPlaceholder('Austin, TX').nth(1).fill('Mumbai, India');
  await ph('Jun 2022').fill('Mar 2023');
  const cur = p.getByLabel('I currently work here').first();
  await C.box('current', cur);
  await C.box('expDates', ph('Jun 2022'));
  await C.shot('exp_dates');
  await cur.check(); await p.waitForTimeout(300);
  await C.shot('exp_current');
  await C.typeFrames(p.getByPlaceholder(/Describe an achievement/).first(), 'Redesigned onboarding, lifting activation by 18%', 'bullet');
  await C.box('addBullet', btn('Add bullet').first());
  await btn('Add bullet').first().click(); await p.waitForTimeout(300);
  await C.shot('exp_bullet_added');

  // 3. Education
  await top(btn('Education'));
  await C.box('hEdu', btn('Education').first());
  await C.box('addSchool', btn('Add school'));
  await C.shot('edu_before');
  await btn('Add school').click(); await p.waitForTimeout(300);
  await C.typeFrames(ph('University of Texas at Austin'), 'National Institute of Design', 'school');
  await ph('B.S.').fill('B.Des.');
  await ph('Computer Science').fill('Interaction Design');
  await ph('2015').fill('2016'); await ph('2019').fill('2020');
  await C.box('degree', ph('B.S.'));
  await C.shot('edu_done');

  // 4. Skills
  await top(btn('Skills'));
  await C.typeFrames(ph('Type a skill and press Enter'), 'Figma\nUser research\nPrototyping\n', 'skills');
  await C.box('hSkills', btn('Skills').first());
  await C.box('addGroup', btn('Add group'));
  await btn('Add group').click(); await p.waitForTimeout(300);
  await C.typeFrames(ph('Frontend').last(), 'Tools', 'group');
  await C.shot('skills_done');

  // 5. Projects, certificates, achievements
  await top(btn('Projects'));
  await C.box('hProj', btn('Projects').first());
  await C.box('addProject', btn('Add project'));
  await btn('Add project').click(); await p.waitForTimeout(300);
  await ph('Task Flow').fill('Clinic booking app');
  await ph('github.com/you/project').fill('priyasharma.design/clinic');
  await p.getByPlaceholder(/Describe an achievement/).nth(2).fill('Cut booking time from 4 minutes to 40 seconds');
  await C.box('projName', ph('Task Flow'));
  await C.box('projBullet', p.getByPlaceholder(/Describe an achievement/).nth(2));
  await C.shot('projects');
  await top(btn('Certificates'));
  await C.box('addCert', btn('Add certificate'));
  await btn('Add certificate').click(); await p.waitForTimeout(300);
  await ph('AWS Certified Solutions Architect – Associate').fill('Google UX Design Certificate');
  await ph('Amazon Web Services').fill('Google');
  await ph('2023').fill('2024');
  await C.box('certName', ph('AWS Certified Solutions Architect – Associate'));
  await C.box('certDate', ph('2023'));
  await C.box('hCert', btn('Certificates').first());
  await C.shot('certs');
  await top(btn('Achievements'));
  await btn('Add bullet').last().click(); await p.waitForTimeout(300);
  await C.typeFrames(p.getByPlaceholder(/Describe an achievement|achievement/i).last(), 'Won Best Design at Smart India Hackathon 2019', 'ach');
  await C.shot('ach_done');
  // final: preview of the finished resume
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(400);
  await C.shot('final');
  await C.done();
})();
