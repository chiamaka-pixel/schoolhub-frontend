import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

// DRAFT: have a Nigerian lawyer or data protection consultant review this text before signing a real client.

const CONTROLLER = 'Chiamaka Julia Kenneth';
const CONTACT_EMAIL = 'Chiamakaehise@gmail.com';
const LOCATION = 'Lekki, Lagos, Nigeria';
const UPDATED = 'December 2026';

interface Section {
  title: string;
  text?: string[];
  bullets?: string[];
}

const sections: Section[] = [
  {
    title: '1. Who we are',
    text: [
      `SchoolHub is a school management platform run by ${CONTROLLER}, ${LOCATION}. This policy explains what personal data the platform handles, why, who can see it, and your rights under the Nigeria Data Protection Act 2023 (NDPA).`,
    ],
    bullets: [
      "Schools: each school that uses SchoolHub decides what student, parent and staff information goes into its records. For that school information, the school is the data controller and SchoolHub processes it on the school's behalf.",
      'SchoolHub: for account, login, security and website data, SchoolHub is the data controller.',
    ],
  },
  {
    title: '2. What information is handled',
    bullets: [
      'Account details: name, username, email address, role (school admin, teacher, parent or student) and the school the account belongs to.',
      'Student records entered by the school: class, enrolment, attendance, test and exam scores, grades, report cards, and the link between a student and a parent.',
      'Fee records entered by the school: fee types, invoices and payments.',
      'Timetable and lesson records: which teacher teaches which subject in which class, and lessons taught.',
      'Notifications sent through the platform, for example an alert when a child is marked absent or late.',
      'Security data: login attempts, and technical details such as IP address and browser type, used to protect accounts against abuse.',
    ],
  },
  {
    title: "3. Children's data",
    text: [
      "Students are often children. Their records are created and managed by their school. SchoolHub does not advertise to children, does not sell data, and does not use student data for marketing. A parent or guardian who has questions about a child's data should contact the school first, or contact us using the details below.",
    ],
  },
  {
    title: '4. Why the information is used',
    bullets: [
      'To run the platform: sign-in, attendance, results, report cards, timetables, fees and notifications.',
      'To keep it secure: prevent unauthorised access, detect abuse and fix problems.',
      'To send messages you need, such as password reset codes and attendance alerts.',
      'To give support when a school or user asks for help.',
    ],
  },
  {
    title: '5. Who can see the information',
    bullets: [
      "Inside a school, access depends on role: school admins see their own school; teachers see only the classes and subjects they teach; parents see only their own children; students see only their own records.",
      "One school can never see another school's data.",
      'We do not sell personal data.',
      'Service providers help us run the platform: hosting (Render), email delivery (Brevo), and Google Fonts for the homepage typefaces. They may process data only to provide their service.',
      'We may disclose information if the law requires it.',
    ],
  },
  {
    title: '6. Where the data is stored',
    text: [
      'Data is stored on servers hosted by Render in Frankfurt, Germany. Our service providers may process data outside Nigeria. We use providers that apply appropriate protection, and we only share what is needed to deliver the service.',
    ],
  },
  {
    title: '7. How long it is kept',
    text: [
      'Records are kept while the school uses SchoolHub. When a school closes its account, or asks us to delete information, we delete or anonymise it within a reasonable time. Backup copies may keep the information for a limited period before they are replaced.',
    ],
  },
  {
    title: '8. Security',
    bullets: [
      'Connections to the website and API use HTTPS.',
      'Access is checked on the server for every request, by role and by school.',
      'Login tokens expire, and accounts are locked after repeated wrong passwords.',
      'The database is not open to the public internet.',
      'Secrets such as database and email keys are stored only in protected server settings.',
      'No system is perfectly secure. If a breach could affect your rights, we will tell the school and the authorities as the law requires.',
    ],
  },
  {
    title: '9. Cookies and browser storage',
    text: [
      'We do not use advertising or tracking cookies. After you sign in, your browser stores a login token so you stay signed in. The homepage loads fonts from Google Fonts, which means Google can see your IP address when that page loads.',
    ],
  },
  {
    title: '10. Your rights',
    text: ['Under the NDPA you can ask to:'],
    bullets: [
      'Know what personal data is held about you and get a copy.',
      'Correct information that is wrong.',
      'Delete information, or restrict how it is used, where the law allows.',
      'Object to certain uses of your data and withdraw consent you gave.',
      'Receive your data in a usable format.',
    ],
  },
  {
    title: '11. How to use your rights or complain',
    text: [
      `For student, parent or staff records, contact the school first, because the school controls them. You can also email us at ${CONTACT_EMAIL} and we will help or pass your request to the school. If you are not satisfied, you may complain to the Nigeria Data Protection Commission (NDPC).`,
    ],
  },
  {
    title: '12. Changes to this policy',
    text: [`We may update this policy. The date at the top shows when it last changed. Last updated: ${UPDATED}.`],
  },
];

function Privacy() {
  return (
    <div className="min-h-screen bg-white text-[#111111]">
      <header className="border-b border-[#E5E0DA]">
        <div className="mx-auto flex h-[72px] w-full max-w-3xl items-center justify-between gap-4 px-5">
          <Link to="/" aria-label="SchoolHub home" className="flex items-center gap-3">
            <span className="font-display grid h-10 w-10 place-items-center rounded-xl bg-[#D7263D] text-[22px] font-extrabold text-white">
              S
            </span>
            <span className="font-display text-[20px] font-bold tracking-tight">SchoolHub</span>
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-2 text-[14px] font-semibold text-[#5F5E5B] transition-colors hover:text-[#D7263D]"
          >
            <ArrowLeft size={16} aria-hidden />
            Back to home
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-5 py-12">
        <h1 className="font-display text-[34px] font-bold leading-tight tracking-tight sm:text-[44px]">Privacy Policy</h1>
        <p className="mt-2 text-[14px] text-[#5F5E5B]">Last updated: {UPDATED}</p>

        <div className="mt-8 flex flex-col gap-8">
          {sections.map((s) => (
            <section key={s.title} className="flex flex-col gap-3">
              <h2 className="font-display text-[22px] font-bold">{s.title}</h2>
              {s.text?.map((t) => (
                <p key={t} className="text-[16px] leading-[26px] text-[#111111]">
                  {t}
                </p>
              ))}
              {s.bullets && (
                <ul className="flex list-disc flex-col gap-2 pl-6">
                  {s.bullets.map((b) => (
                    <li key={b} className="text-[16px] leading-[26px]">
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-[#E5E0DA] bg-[#F6F3EE] p-5">
          <p className="text-[15px] font-semibold">Contact</p>
          <p className="mt-1 text-[15px] text-[#5F5E5B]">
            {CONTROLLER}, {LOCATION}
            <br />
            <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-[#D7263D] hover:underline">
              {CONTACT_EMAIL}
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}

export default Privacy;