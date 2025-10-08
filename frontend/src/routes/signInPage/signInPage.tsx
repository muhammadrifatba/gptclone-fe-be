import { SignIn } from "@clerk/clerk-react";

const SignInPage = () => {
  return (
    <div className="h-100vh flex align-middle justify-centers">
      <SignIn
        path="/sign-in"
        signUpUrl="/sign-up"
        forceRedirectUrl="/dashboard"
      />
    </div>
  );
};

export default SignInPage;
