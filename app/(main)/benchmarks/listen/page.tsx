import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ListeningReview from '@/components/ListeningReview';
export const metadata = { title: 'Blind speech listening review', description: 'Compare six original speech recordings without model names. Score pronunciation, naturalness and usability.', alternates: { canonical: '/benchmarks/listen' } };
export default function Page() { return <><Navbar /><main className="flex-1 w-full"><ListeningReview /></main><Footer /></>; }
