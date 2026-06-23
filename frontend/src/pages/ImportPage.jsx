import React from 'react';
import { Upload } from 'lucide-react';
import Card from '../components/ui/Card';
import GoodreadsImportUpload from '../components/import/GoodreadsImportUpload';

function ImportPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">
          Import from Goodreads
        </h1>
        <p className="mt-2 text-foreground-muted">
          Bring your reading history into your library by uploading a Goodreads CSV export.
        </p>
      </div>

      {/* Upload component */}
      <GoodreadsImportUpload />

      {/* Instructions */}
      <Card>
        <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Upload size={20} className="text-lamp" aria-hidden="true" />
          How to export from Goodreads
        </h2>
        <ol className="mt-3 space-y-2 text-sm text-foreground-muted list-decimal list-inside">
          <li>
            Go to{' '}
            <a
              href="https://www.goodreads.com/review/import"
              target="_blank"
              rel="noopener noreferrer"
              className="text-lamp underline hover:text-primary-300 motion-safe:transition-colors motion-safe:duration-fast"
            >
              goodreads.com/review/import
            </a>
          </li>
          <li>Click the &ldquo;Export Library&rdquo; button at the top of the page.</li>
          <li>Wait for Goodreads to prepare your file, then download the CSV.</li>
          <li>Upload the downloaded CSV file using the drop zone above.</li>
        </ol>
        <p className="mt-4 text-xs text-foreground-muted">
          The import runs in the background. You can leave this page and check back later &mdash;
          your books will appear in your library once processing is complete.
        </p>
      </Card>
    </div>
  );
}

export default ImportPage;
