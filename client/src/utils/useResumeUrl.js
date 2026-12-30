import { useGetPublicPortfolioQuery } from '../redux/api/adminExtendedApi';
import defaultResumePdf from '../assets/Bhagwan_Gire-Resume.pdf';
import { safeUrl } from './safeUrl';

export const useResumeUrl = () => {
    const { data: publicData } = useGetPublicPortfolioQuery();
    const uploaded = safeUrl(publicData?.settings?.profile?.resumeUrl);
    return uploaded || defaultResumePdf;
};
