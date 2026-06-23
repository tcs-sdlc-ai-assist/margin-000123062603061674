import React, { useState, useRef, useCallback } from 'react';
import PropTypes from 'prop-types';
import { Upload, CheckCircle, AlertCircle } from 'lucide-react';
import clsx from 'clsx';
import Card from '../ui/Card';
import Button from '../ui/Button';
import StatusBadge from '../ui/StatusBadge';
import LoadingSpinner from '../ui/LoadingSpinner';
import { useImportGoodreads, useImportStatus } from '../../api/importGoodreads';

const statusVariantMap = {
  processing: 'warning',
  completed: 'success',
  failed: 'error',
};

const statusLabelMap = {
  processing: 'Processing…',
  completed: 'Completed',
  failed: 'Failed',
};

function GoodreadsImportUpload({ className }) {
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [jobId, setJobId] = useState(null);
  const inputRef = useRef(null);

  const importMutation = useImportGoodreads();
  const { data: statusData } = useImportStatus(jobId);

  const handleFile = useCallback((f) => {
    if (f && f.name.endsWith('.csv')) {
      setFile(f);
    }
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragOver(false);
      const dropped = e.dataTransfer.files[0];
      handleFile(dropped);
    },
    [handleFile]
  );

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragOver(false);
  }, []);

  const handleInputChange = useCallback(
    (e) => {
      handleFile(e.target.files[0]);
    },
    [handleFile]
  );

  const handleUpload = useCallback(() => {
    if (!file) return;
    importMutation.mutate(file, {
      onSuccess: (data) => {
        setJobId(data.job_id ?? data.jobId ?? data.id);
      },
    });
  }, [file, importMutation]);

  const status = statusData?.status;
  const successCount = statusData?.success_count ?? 0;
  const totalRows = statusData?.total_rows ?? 0;
  const errors = statusData?.errors ?? [];
  const progressPct = totalRows > 0 ? Math.round((successCount / totalRows) * 100) : 0;

  return (
    <Card className={className}>
      {/* Drop zone */}
      <div
        role="button"
        tabIndex={0}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={clsx(
          'flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 cursor-pointer',
          'motion-safe:transition-colors motion-safe:duration-normal',
          dragOver
            ? 'border-lamp bg-lamp/5'
            : 'border-border hover:border-lamp/50 hover:bg-surface-raised/50'
        )}
      >
        <Upload size={32} className="text-lamp" aria-hidden="true" />
        <p className="text-sm text-foreground-muted text-center">
          Drag &amp; drop your Goodreads CSV here, or{' '}
          <span className="text-lamp font-medium underline">browse</span>
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".csv"
          onChange={handleInputChange}
          className="sr-only"
          aria-label="Select Goodreads CSV file"
        />
      </div>

      {/* Selected file */}
      {file && (
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-sm text-foreground truncate">{file.name}</p>
          <Button
            onClick={handleUpload}
            disabled={importMutation.isPending}
            size="sm"
          >
            {importMutation.isPending ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Uploading…
              </>
            ) : (
              'Upload'
            )}
          </Button>
        </div>
      )}

      {/* Upload error */}
      {importMutation.isError && (
        <p role="alert" className="mt-3 text-sm text-error">
          Upload failed: {importMutation.error?.message ?? 'Unknown error'}
        </p>
      )}

      {/* Import status */}
      {jobId && status && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center gap-2">
            <StatusBadge variant={statusVariantMap[status] ?? 'neutral'}>
              {statusLabelMap[status] ?? status}
            </StatusBadge>
            {status === 'processing' && <LoadingSpinner size="sm" />}
          </div>

          {/* Progress bar */}
          {totalRows > 0 && (
            <div>
              <div className="flex items-center justify-between text-xs text-foreground-muted mb-1">
                <span>
                  {successCount} / {totalRows} books imported
                </span>
                <span>{progressPct}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-surface-raised overflow-hidden">
                <div
                  className="h-full rounded-full bg-lamp motion-safe:transition-all motion-safe:duration-normal"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Completed */}
          {status === 'completed' && (
            <div className="flex items-center gap-2 text-sm text-success">
              <CheckCircle size={16} aria-hidden="true" />
              Import completed successfully!
            </div>
          )}

          {/* Errors */}
          {errors.length > 0 && (
            <div className="space-y-1">
              <p className="text-sm font-medium text-error flex items-center gap-1">
                <AlertCircle size={14} aria-hidden="true" />
                Import errors:
              </p>
              <ul className="list-disc list-inside text-xs text-foreground-muted space-y-0.5 max-h-40 overflow-y-auto">
                {errors.map((err, i) => (
                  <li key={i}>{typeof err === 'string' ? err : err.message ?? JSON.stringify(err)}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

GoodreadsImportUpload.propTypes = {
  className: PropTypes.string,
};

export default GoodreadsImportUpload;
