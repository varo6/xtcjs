export const blogPosts = [
  {
    slug: 'features-you-asked-for',
    cover: 'requests',
    to: '/blog/features-you-asked-for' as const,
    title: 'Features you asked for',
    category: 'Community update',
    author: 'The XTC.js team',
    readingTime: '3 min read',
    excerpt: 'Merging XTCH files, JPEG XL pages and other changes that started as an issue on GitHub, and how to ask for the next one.',
  },
  {
    slug: 'introducing-sticky',
    cover: 'sticky',
    to: '/blog/introducing-sticky' as const,
    title: 'Introducing Sticky',
    category: 'New reader',
    author: 'The XTC.js team',
    readingTime: '2 min read',
    excerpt: 'Your comics and documents, now on reTerminal Sticky. Meet the newest reader supported by XTC.js.',
  },
]

export const [requestsPost, stickyPost] = blogPosts
