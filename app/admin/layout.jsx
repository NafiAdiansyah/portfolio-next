import '../globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';

export const metadata = {
  title: "Admin CMS — Nafi' Portfolio",
  description: 'Portfolio Content Management System',
};

export default function AdminLayout({ children }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="font-mono">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={true}>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
