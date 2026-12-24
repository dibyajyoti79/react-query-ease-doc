import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { ConsentSettings } from '@/components/consent';
import { baseOptions } from '@/lib/layout.shared';

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <HomeLayout {...baseOptions()}>
      {children}
      <footer className="flex justify-center px-4 py-6">
        <ConsentSettings />
      </footer>
    </HomeLayout>
  );
}
