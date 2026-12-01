SELECT cron.schedule(
  'trim-job-run-history',
  '15 9 * * *',
  $$DELETE FROM cron.job_run_details WHERE start_time < now() - interval '7 days'$$
);