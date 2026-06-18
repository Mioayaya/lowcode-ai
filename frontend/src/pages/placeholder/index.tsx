import { Link } from "react-router-dom";
import { PlaceholderPageDiv, PlaceholderPanelSection } from "./style";

type PlaceholderPagePropsType = {
  title: string;
};

export const PlaceholderPage = ({ title }: PlaceholderPagePropsType) => {
  return (
    <PlaceholderPageDiv>
      <PlaceholderPanelSection>
        <p>Coming Soon</p>
        <h1>{title}</h1>
        <Link to="/home">返回 Home</Link>
      </PlaceholderPanelSection>
    </PlaceholderPageDiv>
  );
};
