export const blogPosts = [
  {
    slug: 'features-you-asked-for',
    cover: 'requests',
    to: '/blog/features-you-asked-for' as const,
    title: 'Features you asked for',
    category: 'Community update',
    author: 'The XTC.js team',
    readingTime: '3 min read',
    excerpt: 'A thank you to everyone who has written to us, and a look at the new things in XTC.js that came from your messages.',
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
export const latestPost = blogPosts[0]
