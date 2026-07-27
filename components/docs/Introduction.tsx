import {
  ArticleHeader,
  Lead,
  H2,
  P,
  UL,
  LI,
  DocLink,
  Note,
} from "@/components/docs/prose";

export function Introduction() {
  return (
    <article>
      <ArticleHeader category="Getting started" title="Introduction" />

      <Lead>
        Claralens is a quality-evaluation platform for customer conversations.
        It listens to your voice calls and reads your chat, SMS, and email
        threads, scores each one against the quality standards your team
        defines, and turns the results into insights you can act on. This guide
        explains what the product does and how the pieces fit together.
      </Lead>

      <H2>Who Claralens is for</H2>
      <P>
        Claralens is built for the people responsible for conversation quality —
        QA managers and analysts, team leads, and operations owners. If you
        review calls and chats, coach agents, run calibration sessions, or
        report on compliance and CSAT drivers, this is your workspace. Agents
        and administrators have their own focused views, but the heart of the
        product is the quality workflow.
      </P>

      <H2>The core concepts</H2>
      <P>
        A handful of ideas run through everything in Claralens. Once these click,
        the rest of the product follows naturally.
      </P>
      <UL>
        <LI>
          <b>Interactions &amp; evaluations.</b> An <i>interaction</i> is a
          single conversation — one call, chat, SMS exchange, or email thread. An{" "}
          <i>evaluation</i> is Claralens&rsquo; scored assessment of that
          interaction against a template.
        </LI>
        <LI>
          <b>The scoring model.</b> Every evaluation is a tree: categories hold
          parameters, and parameters hold checkpoints. Weighted results roll up
          into an overall score and a grade, so you can see both the headline
          number and exactly what drove it.
        </LI>
        <LI>
          <b>ZTP (Zero-Tolerance Parameters).</b> Some rules are pass-or-fail no
          matter how good the rest of the call was — a missing disclosure, a
          compliance breach. Failing a ZTP auto-fails the whole evaluation and
          flags it for attention.
        </LI>
        <LI>
          <b>Detectors.</b> The building blocks that decide whether a checkpoint
          passed. A detector can be a straightforward rule or an instruction the
          model interprets against the transcript.
        </LI>
        <LI>
          <b>Templates.</b> A reusable scorecard — the full tree of categories,
          parameters, checkpoints, and weights — that you assign to the
          conversations you want evaluated.
        </LI>
        <LI>
          <b>Batches &amp; assignments.</b> A <i>batch</i> is a set of
          conversations gathered by fetching from a connection or uploading
          files. An <i>assignment</i> pairs a batch with a template and is the
          one thing that actually triggers evaluation.
        </LI>
      </UL>

      <Note>
        New here? The fastest way to get oriented is to open{" "}
        <b>Interactions</b> in the app, pick any evaluated call, and follow the
        score down the tree — the concepts above will make sense immediately.
      </Note>

      <H2>How this documentation is organized</H2>
      <P>The sidebar groups articles by what you&rsquo;re trying to do:</P>
      <UL>
        <LI>
          <b>Getting started</b> — orientation, a quick start, and the core
          concepts in more depth.
        </LI>
        <LI>
          <b>Interactions &amp; evaluations</b> — browsing conversations, reading
          an evaluation, overriding a score, and tracing the evidence behind it.
        </LI>
        <LI>
          <b>Quality setup</b> — building detectors, templates, ZTP parameters,
          and dictionaries.
        </LI>
        <LI>
          <b>Data</b> — connecting sources, creating batches, and running
          assignments.
        </LI>
        <LI>
          <b>Insights &amp; review</b> — dashboards, detector health,
          calibration, and sampling.
        </LI>
        <LI>
          <b>Administration</b> — users and roles, integrations, retention, and
          branding.
        </LI>
        <LI>
          <b>Reference</b> — a glossary, the scoring model in detail, and an FAQ.
        </LI>
      </UL>

      <H2>Where to go next</H2>
      <P>
        Head to{" "}
        <DocLink href="/docs/quick-start">Quick start</DocLink> to set up your
        first evaluation end to end, or read{" "}
        <DocLink href="/docs/core-concepts">Core concepts</DocLink> for a deeper
        tour of the scoring model. Most other articles are on their way — the
        full outline is already in the sidebar so you can see what&rsquo;s
        coming.
      </P>
    </article>
  );
}
