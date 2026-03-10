const mongoose = require('mongoose');
const Scam = require('./models/Scam');

const scamData = [
  { country: 'Argentina', organization: 'Jefatura de Gabinete de Ministros', category: 'Cybercrime', link: 'https://www.argentina.gob.ar/servicio/denunciar-un-delito-informatico' },
  { country: 'Australia', organization: 'Australian Competition & Consumer Commission', category: 'Scams', link: 'https://www.scamwatch.gov.au/report-a-scam' },
  { country: 'Australia', organization: 'Australian Cyber Security Center (ACSC)', category: 'Cybercrime', link: 'https://www.cyber.gov.au/report-and-recover/report' },
  { country: 'Austria', organization: 'Cyber Crime Competence Center (C4)', category: 'Cybercrime', email: 'against-cybercrime@bmi.gv.at' },
  { country: 'Belgium', organization: 'CERT Belgium', category: 'Cybercrime', link: 'https://www.cert.be/en/report-incident' },
  { country: 'Belgium', organization: 'FPS Economy Federal Public Service', category: 'Scams', link: 'https://meldpunt.belgie.be/meldpunt//' },
  { country: 'Belgium', organization: 'Safe On Web', category: 'Frauds', email: 'suspect@safeonweb.be' },
  { country: 'Brazil', organization: 'CERT Brazil', category: 'Cybercrime', email: 'cert@cert.br' },
  { country: 'Bulgaria', organization: 'General Directorate Fighting Organized Crime', category: 'Cybercrime', link: 'https://www.cybercrime.bg/' },
  { country: 'Canada', organization: 'Canadian Centre for Cyber Security', category: 'Cybercrime', link: 'https://www.cyber.gc.ca/en/incident-management' },
  { country: 'China', organization: 'Ministry of Public Security', category: 'Frauds', phone: '+96110' },
  { country: 'Cyprus', organization: 'Cyber Crime Competence Center', category: 'Cybercrime', link: 'https://cybercrime.police.gov.cy/police/CyberCrime.nsf/subscribe_gr/subscribe_gr?OpenForm' },
  { country: 'Denmark', organization: 'Politi', category: 'Frauds', link: 'https://politi.dk/anmeld-kriminalitet' },
  { country: 'Estonia', organization: 'Politsei', category: 'Phishing', link: 'https://cyber.politsei.ee/en' },
  { country: 'Finland', organization: 'Poliisi', category: 'Frauds', link: 'https://poliisi.fi/en/net-tip' },
  { country: 'France', organization: 'Ministere de l\'Interieur et des Outre-Mer (PHAROS)', category: 'Internet Crime', link: 'https://www.internet-signalement.gouv.fr/PharosS1/' },
  { country: 'Germany', organization: 'Polizei', category: 'Internet Crime', link: 'https://www.polizei.de/Polizei/DE/Home/home_node.html' },
  { country: 'Hong Kong', organization: 'Hong Kong Police Force', category: 'Frauds', link: 'https://www1.erc.police.gov.hk/' },
  { country: 'Ireland', organization: 'Garda Siochana', category: 'Frauds', link: 'https://www.garda.ie/en/crime/fraud/' },
  { country: 'Ireland', organization: 'Hotline.ie', category: 'Scams', link: 'https://www.hotline.ie/contact-us/report' },
  { country: 'Japan', organization: 'Japan Anti Fraud Organization', category: 'Frauds', link: 'https://japanantifraud.org/report-a-fraud-in-japan/' },
  { country: 'Kenya', organization: 'Directorate of Criminal Investigations', category: 'Internet Crime', link: 'https://www.cid.go.ke/index.php/2-uncategorised/86-report-crime-online.html' },
  { country: 'Latvia', organization: 'Policija', category: 'Cybercrime', email: 'kanc@vp.gov.lv' },
  { country: 'Netherlands', organization: 'Politie', category: 'Frauds', link: 'https://www.politie.nl/aangifte-of-melding-doen/aangifte-van-oplichting.html' },
  { country: 'Nigeria', organization: 'Police Special Fraud Unit', category: 'Frauds', email: 'report@specialfraudunit.org.ng' },
  { country: 'New Zealand', organization: 'Department of Internal Affairs', category: 'Scams', link: 'scam@reportspam.co.nz' },
  { country: 'New Zealand', organization: 'Netsafe', category: 'Scams', link: 'https://report.netsafe.org.nz/hc/en-au/requests/new' },
  { country: 'Philippines', organization: 'Enforcement and Investor Protection Department of the SEC', category: 'Frauds', phone: '1800-722-6688' },
  { country: 'Philippines', organization: 'NBI Anti-Fraud Division', category: 'Frauds', email: 'afad@nbi.gov.ph' },
  { country: 'Portugal', organization: 'Policia Judiciaria', category: 'Internet Crime', link: 'https://www.policiajudiciaria.pt/' },
  { country: 'Qatar', organization: 'MOI\'s Cyber Crime Investigation Centre', category: 'Cybercrime', email: 'cccc@moi.gov.qa' },
  { country: 'Singapore', organization: 'National Crime Prevention Council', category: 'Scams', link: 'https://www.scamalert.sg/resources/gotscammed' },
  { country: 'South Africa', organization: 'CSIRT', category: 'Cybercrime', email: 'cshubcsirt@cybersecurityhub.gov.za' },
  { country: 'South Korea', organization: 'Ministry of Justice', category: 'Cybercrime', link: 'https://fgn.kics.go.kr/en/jsp/forum/crimeReport01.jsp' },
  { country: 'Spain', organization: 'Policia Nacional', category: 'Frauds', link: 'https://www.policia.es/_es/denuncias.php' },
  { country: 'Sweden', organization: 'Polisen', category: 'Frauds', link: 'https://polisen.se/utsatt-for-brott/polisanmalan/' },
  { country: 'Switzerland', organization: 'Suisse ePolice', category: 'Cybercrime', link: 'https://www.suisse-epolice.ch/#/cybercrime-case' },
  { country: 'Taiwan', organization: 'National Police Agency', category: 'Frauds', link: 'https://165.npa.gov.tw/#/report/statement' },
  { country: 'United Arab Emirates', organization: 'Government', category: 'Cybercrime', link: 'https://u.ae/en/information-and-services/justice-safety-and-the-law/cyber-safety-and-digital-security/report-cybercrimes-online' },
  { country: 'United Kingdom', organization: 'National Fraud & Cyber Crime Reporting Center', category: 'Frauds', link: 'https://reporting.actionfraud.police.uk/login' },
  { country: 'United States of America', organization: 'Federal Trade Commission', category: 'Frauds', link: 'https://reportfraud.ftc.gov/#/' },
  { country: 'United States of America', organization: 'Identity Theft', category: 'Scams', link: 'https://www.identitytheft.gov/#/' },
  { country: 'United States of America', organization: 'FBI', category: 'Cybercrime', link: 'https://www.ic3.gov/Home/ComplaintChoice' },
  { country: 'Vietnam', organization: 'Ministry of Public Security', category: 'Crimes', link: 'https://bocongan.gov.vn/togiactoipham/Pages/huong-dan-to-giac-toi-pham.aspx' }
];

async function seedScamData() {
  try {
    await mongoose.connect('mongodb://localhost:27017/cyberrakshak', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    // Clear existing data
    await Scam.deleteMany({});
    console.log('Cleared existing scam data');

    // Insert new data
    const result = await Scam.insertMany(scamData);
    console.log(`✅ Inserted ${result.length} scam organizations`);

    // Create indexes for faster searching
    await Scam.collection.createIndex({ country: 1 });
    await Scam.collection.createIndex({ organization: 1 });
    await Scam.collection.createIndex({ category: 1 });
    console.log('✅ Created indexes');

    process.exit(0);
  } catch (err) {
    console.error('Error seeding data:', err);
    process.exit(1);
  }
}

seedScamData();
