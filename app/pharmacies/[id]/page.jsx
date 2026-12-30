import Routes from "../../routes";
import { locations } from "../../config";
export const generateStaticParams = () =>
  Object.keys(locations).map((id) => ({ id }));
export default async function Disclosure({ params }) {
  return <Routes id={(await params).id} />;
}
