
import { ReactNode } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

interface PageLayoutProps {
  children: ReactNode;
}

const PageLayout = ({ children }: PageLayoutProps) => {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="no-print">
        <Navbar />
      </div>
      <main className="flex-grow">
        {children}
      </main>
      <div className="no-print">
        <Footer />
      </div>
    </div>
  );
};

export default PageLayout;
