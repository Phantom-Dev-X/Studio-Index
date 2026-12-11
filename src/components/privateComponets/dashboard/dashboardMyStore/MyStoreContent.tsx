import { useEffect, useState } from "react";
import { GetSellerHeaderInfo } from "../../../../services/dashboard/dashboardSettings/SellerSettingsService";

export default function MyStoreContent() {
  const [username, setUsername] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    GetSellerHeaderInfo().then((info) => {
      if (info?.username) {
        setUsername(info.username);
      }
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#070707]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#f6b91c]"></div>
      </div>
    );
  }

  if (!username) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#070707] text-[#88837a]">
        <p>Could not find your store username. Please check your settings.</p>
      </div>
    );
  }

  const storeUrl = `${window.location.origin}/${username}`;

  return (
    <div className="flex-1 flex flex-col h-full bg-[#070707] overflow-hidden">
      <div className="flex-1 w-full h-full border-none">
        <iframe
          src={storeUrl}
          title="My Store"
          className="w-full h-full border-none"
          sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
        />
      </div>
    </div>
  );
}
