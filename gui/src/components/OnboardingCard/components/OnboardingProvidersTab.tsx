import { OnboardingModes } from "core/protocol/core";
import { Button } from "../../index";
import { useSubmitOnboarding } from "../hooks/useSubmitOnboarding";

interface OnboardingProvidersTabProps {
  /** Whether this is being shown in a dialog context */
  isDialog?: boolean;
}

export function OnboardingProvidersTab({
  isDialog,
}: OnboardingProvidersTabProps) {
  const { submitOnboarding } = useSubmitOnboarding(
    OnboardingModes.API_KEY,
    isDialog,
  );

  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="w-full max-w-md">
        <div className="mt-5 space-y-6">
          <div className="space-y-3 text-sm">
            <p className="m-0">
              This secure build uses a preconfigured local model setup.
            </p>
            <p className="m-0">
              Start your approved local model service, then continue to the
              tutorial.
            </p>
          </div>

          <Button
            type="button"
            onClick={() => submitOnboarding()}
            className="w-full cursor-pointer hover:opacity-90"
          >
            Continue
          </Button>
        </div>
      </div>
    </div>
  );
}
