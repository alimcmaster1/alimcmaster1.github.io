import InferenceBreakEven from './InferenceBreakEven';

export const tech = {
  title: 'Tech blog',
  description: 'Notes on AI, infrastructure and software.',
};

// Newest first. Each post's text is its own component in this folder.
export const techPosts = [
  {
    slug: 'inference-break-even',
    title: 'When does AI inference break even?',
    date: '2026-12-16',
    excerpt:
      'How busy does a GPU rack need to be to pay for itself? I guessed 25%. It came out nearer 10%.',
    Body: InferenceBreakEven,
  },
];
