import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createMetadata, articleJsonLd, faqJsonLd, breadcrumbJsonLd, SITE_URL } from "@/lib/metadata";
import { MODALITIES } from "@/lib/professionalCore.mjs";
import AnswerBlock from "@/components/AnswerBlock";

const PUBLISHED = "2026-11-30";
const PUBLISHED_LABEL = "November 30, 2026";

type Explainer = {
  title: string;
  description: string;
  keywords: string[];
  answerWhat: string;
  answerWho: string;
  answerBottomLine: string;
  intro: string[];
  session: string[];
  usedFor: string[];
  fit: string[];
  glance: [string, string][];
  objection: { question: string; answer: string };
  faqs: { question: string; answer: string }[];
  sources: { label: string; url: string }[];
  relatedTool?: { label: string; href: string };
};

const EXPLAINERS: Record<string, Explainer> = {
  emdr: {
    title: "What Is EMDR Therapy? A Plain-Language Guide",
    description:
      "EMDR is a structured therapy that helps the brain reprocess distressing memories using bilateral stimulation such as guided eye movements. What it is, what a session is like, and how to tell if it might fit.",
    keywords: ["what is EMDR", "EMDR therapy", "eye movement desensitization and reprocessing", "EMDR for PTSD", "EMDR sessions"],
    answerWhat:
      "EMDR (Eye Movement Desensitization and Reprocessing) is a structured psychotherapy. While you briefly hold a distressing memory in mind, the therapist guides bilateral stimulation, usually side-to-side eye movements, tones, or taps, in short sets.",
    answerWho:
      "Adults and children working through trauma and PTSD symptoms with a trained, licensed clinician. EMDR is delivered in a set eight-phase protocol, so training matters: ask a provider where they trained.",
    answerBottomLine:
      "EMDR does not require you to describe the traumatic event in detail or do homework between sessions. It is a real clinical treatment with a defined protocol, not a relaxation trick, and it is not emergency care.",
    intro: [
      "EMDR was developed in the late 1980s by psychologist Francine Shapiro. Its starting idea is that some distressing memories get stored in the brain in an unprocessed form, so they keep getting triggered in the present. EMDR is designed to help the brain resume processing those memories so they become less vivid and less upsetting when they come up.",
      "It is a psychotherapy, which means it is talk-based treatment with a licensed clinician. It is not a medication, not a brain stimulation device treatment, and not something to practice on yourself from a video: the protocol includes preparation and safety steps before any memory work begins.",
    ],
    session: [
      "Sessions usually last 60 to 90 minutes. The first sessions are history-taking and preparation: you and the therapist identify what you want to work on and build coping skills so you can handle difficult moments, in and out of session.",
      "In the processing sessions, you briefly focus on a target memory, the image, a negative belief about yourself connected to it, and the feelings and body sensations it brings up. The therapist then guides sets of bilateral stimulation, most often having you follow their fingers with your eyes, and asks what you notice after each set. You do not have to narrate the event in detail.",
      "Every session ends with a closing step that brings you back to the present, and the next session starts by re-checking how the target memory feels now.",
    ],
    usedFor: [
      "Post-traumatic stress disorder (PTSD) and trauma symptoms after events such as accidents, violence, abuse, or disasters",
      "Distressing life experiences that keep getting triggered, including grief and some anxiety and panic symptoms",
      "The World Health Organization, the American Psychiatric Association, and the U.S. Department of Veterans Affairs recognize EMDR as a treatment for PTSD",
    ],
    fit: [
      "It might fit if a specific memory or set of memories keeps intruding, and talking through the event in detail feels like a barrier to starting therapy.",
      "It might fit if you prefer a structured treatment with a defined sequence of phases over open-ended talk therapy.",
      "It may not be the first step if you are in crisis right now or do not yet have stable support and coping skills; EMDR preparation phases exist for exactly that reason, and a clinician can help you sequence the work.",
    ],
    glance: [
      ["Developed by", "Francine Shapiro, late 1980s"],
      ["Professional body", "EMDR International Association (EMDRIA)"],
      ["Structure", "Eight-phase protocol"],
      ["Typical session length", "60 to 90 minutes"],
      ["Talking in detail about the event", "Not required"],
      ["Homework between sessions", "Not required"],
    ],
    objection: {
      question: "Do I have to relive the trauma and describe it in detail?",
      answer:
        "No. EMDR asks you to hold the memory in mind briefly while processing, but you do not need to give a detailed account of what happened. Many people choose EMDR for exactly this reason. The therapist controls the pace, and you can pause at any time.",
    },
    faqs: [
      {
        question: "How many EMDR sessions does it take?",
        answer:
          "It varies with the person and the history being treated. Harvard Health notes that people often meet once or twice a week for a total of about six to twelve sessions for a single-incident trauma, while longer or repeated trauma usually takes more. Your therapist should give you a rough plan after the first sessions.",
      },
      {
        question: "Is EMDR the same as hypnosis?",
        answer:
          "No. You stay awake, alert, and in control during EMDR, and you can stop the process at any time. The eye movements or other bilateral stimulation are the distinctive part, but the therapy around them is a structured clinical protocol.",
      },
      {
        question: "How do I find a qualified EMDR therapist?",
        answer:
          "Look for a licensed clinician who has completed EMDRIA-approved training, and ask about that training directly. On MindCheck Tools, providers who offer EMDR list it under Therapy specialties on their profile, and profiles link back to this guide.",
      },
    ],
    sources: [
      { label: "American Psychological Association: EMDR therapy for PTSD", url: "https://www.apa.org/topics/psychotherapy/emdr-therapy-ptsd?trk=public_post_comment-text" },
      { label: "Harvard Health: What is EMDR therapy, and who can it help?", url: "https://www.health.harvard.edu/mental-health/what-is-emdr-therapy-and-who-can-it-help" },
    ],
  },
  act: {
    title: "What Is ACT Therapy? A Plain-Language Guide",
    description:
      "ACT (acceptance and commitment therapy) builds psychological flexibility: making room for difficult thoughts and feelings while acting on what matters to you. What it is, what a session is like, and how to tell if it might fit.",
    keywords: ["what is ACT therapy", "acceptance and commitment therapy", "psychological flexibility", "ACT therapist", "ACT vs CBT"],
    answerWhat:
      "ACT, said as one word, is acceptance and commitment therapy. Instead of trying to eliminate difficult thoughts and feelings, it teaches you to make room for them and to act on your values anyway. Its stated goal is psychological flexibility.",
    answerWho:
      "People whose struggle with anxiety, low mood, chronic stress, or unwanted thoughts is taking up more and more of their life. ACT is used one-on-one, in groups, and by telehealth, for a wide range of concerns.",
    answerBottomLine:
      "ACT does not ask you to believe your thoughts are wrong, and it is not positive thinking. It changes your relationship to your thoughts so they have less control over what you do next.",
    intro: [
      "ACT was developed in the 1980s by Steven Hayes and colleagues and belongs to the behavioral and cognitive therapy family. The Association for Contextual Behavioral Science (ACBS) is its professional community. ACT starts from a practical observation: the more people fight to control unwanted thoughts and feelings, the more those experiences tend to run their lives.",
      "The goal, in ACBS's terms, is psychological flexibility: being present with what is happening, making room for difficult inner experiences, and changing or persisting in behavior when doing so serves what you value. Symptom relief often matters to clients, but in ACT it is pursued indirectly, through a life that is working better.",
    ],
    session: [
      "ACT sessions are conversational and experiential. Expect metaphors, short exercises, and mindfulness practice in the room, not just discussion. A therapist might ask you to notice a thought as a thought, for example by picturing it as a leaf on a stream, rather than arguing with whether it is true.",
      "A large part of the work is clarifying values: the qualities you want your actions to reflect, such as being a present parent or a reliable friend. Sessions then turn those values into committed actions, concrete steps you take between sessions even when it is uncomfortable.",
      "The six processes woven through the work are acceptance, cognitive defusion (changing how you relate to thoughts), being present, self-as-context, values, and committed action.",
    ],
    usedFor: [
      "Anxiety and depression, where avoidance of feelings often keeps people stuck",
      "Chronic pain, illness, and workplace stress, where the goal includes living well alongside something that may not disappear",
      "Substance use and other habits people maintain partly to escape uncomfortable thoughts, urges, and feelings",
    ],
    fit: [
      "It might fit if you have spent a lot of energy trying not to feel or think certain things, and that effort itself is costing you.",
      "It might fit if you want therapy oriented toward values and action, what you will do differently, more than toward analyzing the past.",
      "It may be a slower fit if you want a highly structured, skills-and-worksheets program with a fixed session count; ACT is principled but flexible in form, and there is no official ACT certification, so ask any provider about their specific training.",
    ],
    glance: [
      ["Developed by", "Steven Hayes and colleagues, 1980s"],
      ["Professional body", "Association for Contextual Behavioral Science (ACBS)"],
      ["Core goal", "Psychological flexibility"],
      ["Core processes", "Six: acceptance, defusion, presence, self-as-context, values, committed action"],
      ["Official certification", "None (per ACBS); ask about training"],
      ["Format", "Individual, group, or telehealth"],
    ],
    objection: {
      question: "Is ACT just accepting things and giving up on change?",
      answer:
        "No. Acceptance in ACT means making room for thoughts and feelings you cannot directly control, precisely so your energy can go to committed action: the behavior you can control. Half the name is commitment. An ACT therapist will push on actions and follow-through, not on resignation.",
    },
    faqs: [
      {
        question: "How is ACT different from CBT?",
        answer:
          "Both come from the behavioral and cognitive therapy family. CBT typically works on identifying and evaluating the content of unhelpful thoughts, while ACT works on your relationship to thoughts, noticing them without obeying or fighting them, and puts more weight on values-guided action. Many therapists blend the two.",
      },
      {
        question: "How long does ACT take?",
        answer:
          "ACBS does not publish a typical number of sessions for ACT in general, because length depends on the concern and the setting. Ask a provider at the start what they expect and how you will both know it is helping.",
      },
      {
        question: "How do I find an ACT therapist?",
        answer:
          "Ask about ACT-specific training, such as workshops and peer consultation, since there is no official certification to check. On MindCheck Tools, providers who offer ACT list it under Therapy specialties on their profile.",
      },
    ],
    sources: [
      { label: "Hayes et al., Acceptance and Commitment Therapy and Contextual Behavioral Science (PMC review)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3635495/" },
      { label: "Association for Contextual Behavioral Science (professional community for ACT)", url: "https://en.wikipedia.org/wiki/Association_for_Contextual_Behavioral_Science" },
    ],
  },
};

EXPLAINERS.dbt = {
  title: "What Is DBT Therapy? A Plain-Language Guide",
  description:
    "DBT (dialectical behavior therapy) is a skills-based therapy built on balancing acceptance and change. What it is, what a session is like, the four skills modules, and how to tell if it might fit.",
  keywords: ["what is DBT", "dialectical behavior therapy", "DBT skills", "DBT therapist", "DBT for borderline personality disorder"],
  answerWhat:
    "DBT is dialectical behavior therapy, a structured, skills-based form of cognitive-behavioral therapy developed by Marsha Linehan. Dialectical means holding two opposites at once: accepting yourself and your life as they are now, and working to change what causes suffering.",
  answerWho:
    "People with intense, fast-shifting emotions, self-harm or suicidal urges, or relationships that keep blowing up. DBT was created for borderline personality disorder and chronic suicidal behavior, and is now used more widely for emotion regulation problems.",
  answerBottomLine:
    "Full DBT is a program, not just weekly talk therapy: individual therapy, a skills group, between-session coaching, and a consultation team for the therapists. Many providers offer DBT-informed therapy or skills-only groups, which are related but not the same thing, so ask what a provider actually offers.",
  intro: [
    "Marsha Linehan developed DBT at the University of Washington in the late 1970s and 1980s, working with people who were chronically suicidal and had not been helped by standard cognitive-behavioral therapy. Her insight was that change strategies alone felt invalidating to these clients; treatment had to balance acceptance, including mindfulness drawn from contemplative practice, with change.",
    "DBT is a treatment with defined components and manuals, taught through Behavioral Tech and the Linehan Institute. It is not a synonym for skills worksheets alone, and it is not emergency care: if you are in immediate danger, call 988 or emergency services.",
  ],
  session: [
    "In comprehensive DBT you attend a weekly individual session and a weekly skills training group, usually for about a year, cycling through the skills curriculum twice. Between sessions you can use brief phone coaching to apply skills in real moments, and you track urges and skills on a diary card that guides the individual session.",
    "Skills training teaches four modules. Mindfulness is the foundation: noticing the present moment without judgment. Distress tolerance covers surviving a crisis without making it worse, with skills such as TIPP and radical acceptance. Emotion regulation covers understanding emotions and reducing how often they overwhelm you. Interpersonal effectiveness covers asking for what you need and setting limits while keeping relationships and self-respect.",
    "Individual sessions use those skills on your specific targets, in a set order: life-threatening behaviors first, then behaviors that interfere with therapy, then quality-of-life problems.",
  ],
  usedFor: [
    "Borderline personality disorder, the population DBT was built for and where its evidence base is strongest",
    "Chronic suicidal behavior and self-harm",
    "Severe emotion dysregulation, and programs adapted for substance use disorders and eating disorders",
  ],
  fit: [
    "It might fit if emotions regularly escalate faster than you can manage them and you want concrete, rehearsed skills rather than insight alone.",
    "It might fit if you can commit to the full program's time: weekly individual therapy plus a weekly group for months. The structure is the treatment.",
    "It may not fit if you want unstructured talk therapy, or if a provider offers only a worksheet group while calling it comprehensive DBT. Ask which components they provide.",
  ],
  glance: [
    ["Developed by", "Marsha Linehan, University of Washington"],
    ["Professional body", "Behavioral Tech and The Linehan Institute"],
    ["Components of comprehensive DBT", "Individual therapy, skills group, phone coaching, therapist consultation team"],
    ["Skills modules", "Four: mindfulness, distress tolerance, emotion regulation, interpersonal effectiveness"],
    ["Typical program length", "About a year of weekly individual and group sessions"],
    ["Between sessions", "Diary card tracking and skills practice"],
  ],
  objection: {
    question: "Is DBT only for borderline personality disorder?",
    answer:
      "No, though that is where it started and where the strongest evidence sits. Because DBT targets emotion dysregulation itself, clinicians also use it for self-harm, substance use, and eating disorders, often in adapted programs. What matters is fit between your problems and the treatment's targets, which a DBT clinician can assess with you.",
  },
  faqs: [
    {
      question: "What is the difference between DBT and CBT?",
      answer:
        "DBT grew out of CBT and keeps its behavioral core, then adds acceptance and mindfulness strategies, a dialectical balance between acceptance and change, and a multi-component program structure with skills training and coaching. CBT is usually a single weekly session focused on thoughts and behaviors.",
    },
    {
      question: "What if a provider only offers a DBT skills group?",
      answer:
        "Skills training on its own can be useful, and there is growing evidence for skills-only formats, but it is not comprehensive DBT. Ask the provider which components they offer and how they handle crises between sessions, so you know what you are signing up for.",
    },
    {
      question: "How do I find a DBT therapist?",
      answer:
        "Ask about DBT training and which components the program includes; comprehensive programs are team-based. On MindCheck Tools, providers who offer DBT list it under Therapy specialties on their profile, and our DBT crisis skills page shows the distress tolerance skills in action.",
    },
  ],
  sources: [
    { label: "Behavioral Tech: Marsha M. Linehan, developer of DBT", url: "https://behavioraltech.org/staff-member/marsha-linehan-phd-abpp/" },
    { label: "University of Washington Behavioral Research and Therapy Clinics: DBT overview", url: "https://depts.washington.edu/uwbrtc/wp-json/wp/v2/pages/53" },
  ],
  relatedTool: { label: "See the DBT distress tolerance skills", href: "/dbt-crisis-skills" },
};

EXPLAINERS.cbt = {
  title: "What Is CBT Therapy? A Plain-Language Guide",
  description:
    "CBT (cognitive behavior therapy) is a structured, present-focused therapy based on how thoughts shape feelings and behavior. What it is, what a session is like, and how to tell if it might fit.",
  keywords: ["what is CBT", "cognitive behavior therapy", "CBT therapist", "cognitive model", "CBT sessions"],
  answerWhat:
    "CBT is cognitive behavior therapy, a structured, present-oriented psychotherapy. It is built on the cognitive model: how you interpret a situation shapes how you feel and act, so learning to spot and evaluate unhelpful thoughts is a practical route to feeling and functioning better.",
  answerWho:
    "People dealing with depression, anxiety, insomnia, stress, and many other concerns who want an active, skills-based treatment with goals and practice between sessions. CBT is one of the most widely practiced and researched forms of therapy.",
  answerBottomLine:
    "CBT is collaborative and time-sensitive: you and the therapist set an agenda, learn skills, and test them in daily life, with the aim that you become your own therapist over time. It is not just talking about the past, and it is not forced positive thinking.",
  intro: [
    "CBT was developed in the 1960s and 1970s by psychiatrist Aaron T. Beck, and the Beck Institute, which he co-founded with Judith Beck, remains its best-known training body. Beck's cognitive model holds that in psychological distress, thinking often becomes inaccurate or unhelpful, and that evaluating thoughts more realistically reduces negative emotion and unhelpful behavior.",
    "It is a family of treatments rather than one script: a CBT therapist builds an individual formulation of your difficulties and draws on techniques, including behavioral experiments, exposure, and skills practice, that fit it. It is not psychoanalysis, and it does not require exploring childhood in depth, though history can inform the formulation.",
  ],
  session: [
    "Sessions are structured. You and the therapist typically check your mood, set an agenda together, review the practice you did during the week, work on one or two current problems, and agree on new practice, often called homework, before the next session.",
    "A signature exercise is the thought record: you write down a situation, the automatic thoughts that ran through your mind, and the emotions that followed, then examine how realistic the thoughts are and what a more balanced reading would be. Over time you learn to run that check yourself, in the moment.",
    "CBT is time-sensitive and goal-oriented. Progress is usually reviewed against the goals you set, and many courses of CBT for a specific problem run in a matter of months of weekly sessions, though length varies.",
  ],
  usedFor: [
    "Depression and anxiety disorders, the concerns CBT was first developed and tested for",
    "Insomnia, chronic stress, and anger problems, where thought and behavior patterns maintain the problem",
    "Substance use and relapse prevention, where identifying triggers and high-risk thoughts is part of the work",
  ],
  fit: [
    "It might fit if you want a practical, structured therapy with clear goals and things to practice between sessions.",
    "It might fit if your difficulties involve recognizable thought loops, rumination, worst-case predictions, harsh self-criticism, that you want tools to interrupt.",
    "It may be a weaker fit if you mainly want open-ended exploration of relationships and the past without agendas or homework; tell a prospective therapist that, and ask how they work.",
  ],
  glance: [
    ["Developed by", "Aaron T. Beck, 1960s and 1970s"],
    ["Professional body", "Beck Institute for Cognitive Behavior Therapy"],
    ["Core model", "Thoughts influence feelings and behavior"],
    ["Session style", "Structured, agenda-based, collaborative"],
    ["Between sessions", "Practice and thought records (homework)"],
    ["Research base", "Studied in more than 2,000 studies (Beck Institute)"],
  ],
  objection: {
    question: "Is CBT just positive thinking?",
    answer:
      "No. CBT does not ask you to swap a negative thought for a cheerful one. It asks you to evaluate the thought: what is the evidence for and against it, and what is a more accurate reading? Sometimes the accurate reading is that a real problem exists, and then CBT turns to problem-solving and action.",
  },
  faqs: [
    {
      question: "How long does CBT take?",
      answer:
        "CBT is designed to be time-sensitive, and many focused courses run for a few months of weekly sessions, but the Beck Institute is clear that length depends on the problem and the person. Ask a provider what they would expect for your concern and how progress will be measured.",
    },
    {
      question: "What is the difference between CBT and regular talk therapy?",
      answer:
        "CBT has a structure talk therapy usually lacks: an agenda, specific skills taught and practiced, homework between sessions, and goals you measure against. Supportive listening is part of it, but the active ingredient is learning to evaluate thoughts and change behavior patterns yourself.",
    },
    {
      question: "How do I find a CBT therapist?",
      answer:
        "Ask whether the therapist practices CBT specifically and how they structure sessions; many therapists borrow CBT techniques without running the full model. On MindCheck Tools, providers who offer CBT list it under Therapy specialties on their profile.",
    },
  ],
  sources: [
    { label: "Beck Institute: Understanding CBT", url: "https://beckinstitute.org/about/understanding-cbt/?ref=blog.lang.chat" },
    { label: "Beck Institute Cares: What is CBT?", url: "https://cares.beckinstitute.org/about-cbt/" },
  ],
  relatedTool: { label: "Try the CBT thought record tool", href: "/cbt-thought-record" },
};

export function generateStaticParams() {
  return MODALITIES.filter(modality => modality.articleSlug).map(modality => ({ modality: modality.articleSlug as string }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ modality: string }> }): Promise<Metadata> {
  const { modality: slug } = await params;
  const explainer = EXPLAINERS[slug];
  if (!explainer) return {};
  const path = `/therapists/specialties/${slug}`;
  return createMetadata({
    path,
    title: explainer.title,
    description: explainer.description,
    keywords: explainer.keywords,
    openGraph: { title: explainer.title, description: explainer.description, url: `${SITE_URL}${path}`, type: "article" },
  });
}

export default async function SpecialtyPage({ params }: { params: Promise<{ modality: string }> }) {
  const { modality: slug } = await params;
  const modality = MODALITIES.find(entry => entry.articleSlug === slug);
  const explainer = EXPLAINERS[slug];
  if (!modality || !explainer) notFound();
  const path = `/therapists/specialties/${slug}`;
  const pageUrl = `${SITE_URL}${path}`;
  const directoryHref = "/therapists";

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleJsonLd({
            title: explainer.title, description: explainer.description, url: pageUrl,
            datePublished: PUBLISHED, dateModified: PUBLISHED,
          })),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(explainer.faqs)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd([
            { name: "Home", url: SITE_URL },
            { name: "Therapists", url: `${SITE_URL}/therapists` },
            { name: "Therapy specialties", url: `${SITE_URL}/therapists/specialties` },
            { name: modality.name, url: pageUrl },
          ])),
        }}
      />
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          <Link className="underline" href="/therapists/specialties">Therapy specialties</Link> / {modality.name}
        </p>
        <h1 className="mt-2 text-3xl font-bold">{explainer.title}</h1>
        <div className="mt-3 border-l-4 border-sage-200 pl-4 dark:border-sage-800">
          <p className="text-sm font-medium">By Jason Ramirez</p>
          <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
            Published: <time dateTime={PUBLISHED}>{PUBLISHED_LABEL}</time>
            {" · "}Last reviewed: <time dateTime={PUBLISHED}>{PUBLISHED_LABEL}</time>
          </p>
        </div>
        <div className="mt-6">
          <AnswerBlock what={explainer.answerWhat} who={explainer.answerWho}
            bottomLine={explainer.answerBottomLine} lastUpdated={PUBLISHED} />
        </div>
        <p className="mt-6">
          <Link className="underline" href={directoryHref}>Find California therapists who list {modality.name}</Link>
        </p>
        {explainer.intro.map((paragraph, index) => (
          <p key={index} className="mt-4 text-neutral-800 dark:text-neutral-200">{paragraph}</p>
        ))}
        <h2 className="mt-8 text-2xl font-semibold">What a session is like</h2>
        {explainer.session.map((paragraph, index) => (
          <p key={index} className="mt-3 text-neutral-800 dark:text-neutral-200">{paragraph}</p>
        ))}
        <h2 className="mt-8 text-2xl font-semibold">What it is commonly used for</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          {explainer.usedFor.map((item, index) => <li key={index}>{item}</li>)}
        </ul>
        <h2 className="mt-8 text-2xl font-semibold">How to tell if it might fit</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          {explainer.fit.map((item, index) => <li key={index}>{item}</li>)}
        </ul>
        <h2 className="mt-8 text-2xl font-semibold">{modality.name} at a glance</h2>
        <table className="mt-3 w-full border-collapse text-left">
          <tbody>
            {explainer.glance.map(([label, value]) => (
              <tr key={label} className="border-b border-neutral-300 dark:border-neutral-700">
                <th className="py-2 pr-4 font-medium align-top">{label}</th>
                <td className="py-2">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h2 className="mt-8 text-2xl font-semibold">A common question</h2>
        <h3 className="mt-3 text-lg font-medium">{explainer.objection.question}</h3>
        <p className="mt-2 text-neutral-800 dark:text-neutral-200">{explainer.objection.answer}</p>
        {explainer.relatedTool && (
          <p className="mt-6">
            <Link className="underline" href={explainer.relatedTool.href}>{explainer.relatedTool.label}</Link>
          </p>
        )}
        <h2 className="mt-8 text-2xl font-semibold">Frequently asked questions</h2>
        {explainer.faqs.map(faq => (
          <div key={faq.question} className="mt-4">
            <h3 className="text-lg font-medium">{faq.question}</h3>
            <p className="mt-1 text-neutral-800 dark:text-neutral-200">{faq.answer}</p>
          </div>
        ))}
        <h2 className="mt-8 text-2xl font-semibold">Sources</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          {explainer.sources.map(source => (
            <li key={source.url}><a className="underline" href={source.url} rel="noreferrer">{source.label}</a></li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">
          Written from the sources above, checked {PUBLISHED_LABEL}. This page is educational and is not medical advice or a recommendation of any treatment for any person.
        </p>
        <div className="mt-8 rounded-lg border border-neutral-400 p-4">
          <p className="font-medium">Ready to look for a therapist?</p>
          <p className="mt-1">
            <Link className="underline" href={directoryHref}>Browse California therapists who list {modality.name}</Link>
            {" · "}
            <Link className="underline" href="/therapists/specialties">Compare all therapy specialties</Link>
          </p>
        </div>
      </div>
    </>
  );
}
