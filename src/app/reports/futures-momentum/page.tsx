import ReportReader from './ReportReader';
import { pageMetadata } from '@/lib/pageMetadata';
import { futuresReport } from '@/lib/futuresReport';

export const metadata = pageMetadata(futuresReport.path);

export default function ReportPage() {
  return <ReportReader />;
}
