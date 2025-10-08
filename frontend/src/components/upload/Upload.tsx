import { IKContext, IKUpload } from "imagekitio-react";
import { useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Paperclip, PaperclipIcon } from "lucide-react";

// Define types for your component props
interface UploadProps {
  setImg: React.Dispatch<
    React.SetStateAction<{
      isLoading: boolean;
      error: string;
      dbData: any;
      aiData: any;
    }>
  >;
}

// Define types for the authenticator response
interface AuthResponse {
  signature: string;
  expire: number;
  token: string;
}

const urlEndpoint = import.meta.env.VITE_IMAGE_KIT_ENDPOINT;
const publicKey = import.meta.env.VITE_IMAGE_KIT_PUBLIC_KEY;

const authenticator = async (): Promise<AuthResponse> => {
  try {
    // Important change: Use your environment variable instead of hardcoded URL
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/upload`);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Request failed with status ${response.status}: ${errorText}`
      );
    }

    const data = await response.json();
    const { signature, expire, token } = data;
    return { signature, expire, token };
  } catch (error) {
    throw new Error(
      `Authentication request failed: ${(error as Error).message}`
    );
  }
};

const Upload: React.FC<UploadProps> = ({ setImg }) => {
  // Create a ref for the IKUpload component
  const ikUploadRef = useRef<any>(null);

  // Add an effect to log the ref value after component mounts
  useEffect(() => {
    console.log("IKUpload ref after mount:", ikUploadRef.current);
  }, []);

  const onError = (err: Error): void => {
    console.log("Error", err);
    setImg((prev) => ({ ...prev, isLoading: false, error: err.message }));
  };

  const onSuccess = (res: any): void => {
    console.log("Success", res);
    setImg((prev) => ({ ...prev, isLoading: false, dbData: res }));
  };

  const onUploadProgress = (progress: number): void => {
    console.log("Progress", progress);
  };

  const onUploadStart = (evt: React.ChangeEvent<HTMLInputElement>): void => {
    const file = evt.target.files?.[0];

    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setImg((prev) => ({
        ...prev,
        isLoading: true,
        aiData: {
          inlineData: {
            data: result.split(",")[1],
            mimeType: file.type,
          },
        },
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleButtonClick = () => {
    console.log("Button clicked, ikUploadRef:", ikUploadRef.current);
    if (ikUploadRef.current) {
      // Accessing the input element through the IKUpload component
      const inputElement = ikUploadRef.current.uploadInput;
      if (inputElement) {
        console.log("Input element found, clicking...");
        inputElement.click();
      } else {
        console.error("Input element not found in IKUpload ref");
      }
    } else {
      console.error("IKUpload ref is null");
    }
  };

  return (
    <IKContext
      urlEndpoint={urlEndpoint}
      publicKey={publicKey}
      authenticator={authenticator}
    >
      {/* Critical change: Using ref instead of inputRef */}
      <IKUpload
        fileName="test-upload.png"
        onError={onError}
        onSuccess={onSuccess}
        useUniqueFileName={true}
        onUploadProgress={onUploadProgress}
        onUploadStart={onUploadStart}
        className="hidden"
        ref={ikUploadRef}
      />
      {
        <label onClick={() => ikUploadRef.current.click()}>
          <PaperclipIcon className="cursor-pointer text-muted-foreground hover:text-black"  />
        </label>
      }
    </IKContext>
  );
};

export default Upload;
