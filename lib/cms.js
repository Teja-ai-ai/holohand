import { createClient } from '@sanity/client';

export const client = createClient({
  projectId: process.env.NEXT_PUBLIC_CMS_PROJECT_ID || 'mockproject',
  dataset: process.env.NEXT_PUBLIC_CMS_DATASET || 'production',
  useCdn: true,
  apiVersion: '2023-05-03',
  // Use a server-only env var for the Sanity token so secrets are not exposed to client bundles.
  token: process.env.SANITY_READ_TOKEN || undefined,
});

const MOCK_DATA = {
  newsletters: [
    { _id: '1', title: 'Q4 Market Insights', excerpt: 'Deep dive into emerging tech trends.', url: '#' },
    { _id: '2', title: 'The AI Revolution', excerpt: 'How Generative AI is changing B2B.', url: '#' },
  ],
  ebooks: [
    { _id: '3', title: 'Future of Holography', excerpt: 'Download our whitepaper.', url: '#' }
  ]
};

export async function fetchBusinessContent() {
  const pid = process.env.NEXT_PUBLIC_CMS_PROJECT_ID;
  
  // If we are using the mock ID, return mock data immediately without connecting to Sanity
  if (!pid || pid === 'mockproject') {
    return MOCK_DATA;
  }

  try {
    const data = await client.fetch(`{
      "newsletters": *[_type == "newsletter"] | order(_createdAt desc)[0..2] {
        _id, title, excerpt, "url": url.current
      },
      "ebooks": *[_type == "ebook"] | order(_createdAt desc)[0..1] {
        _id, title, excerpt, "url": file.asset->url
      }
    }`);
    return data;
  } catch (error) {
    console.error("CMS Fetch Error:", error);
    return MOCK_DATA;
  }
}