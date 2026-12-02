import SignUpField from '@/components/ui/SignUpField';

// Figma "Subscribe" (Text field "Email address" + "Get the Diary by email").
// The shared SignUpField does the work (source "diary"; saved in this
// browser until the mailing list is connected, and it says so). Its
// 'label-above' layout puts the visible label over the field and drops the
// button under it, full width, on phones, as in Figma.

export default function DiarySignUp({ className = '' }: { className?: string }) {
  return (
    <div className={className}>
      <SignUpField
        source="diary"
        label="Email address"
        placeholder="you@example.com"
        buttonLabel="Get the Diary by email"
        doneMessage="You're on the list for the Diary. We'll send each month's essay."
        layout="label-above"
      />
    </div>
  );
}
