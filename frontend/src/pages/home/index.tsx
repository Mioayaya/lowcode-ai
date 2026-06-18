import {
  HomeHeroSection,
  HomeSummaryCardArticle,
  HomeSummaryGridSection,
  HomeWorkspaceSection,
} from "./style";

const summaryCards = [
  {
    title: "Form Modeling",
    description:
      "Configure pages, groups, fields, validation rules, and field permissions.",
  },
  {
    title: "Data Entry",
    description:
      "Create drafts, submit records, and view data from published form versions.",
  },
  {
    title: "Action Flow",
    description:
      "Trigger saves, field writebacks, internal calls, and approval launches.",
  },
  {
    title: "Workflow",
    description:
      "Support submit, approve, reject, transfer, and approval history.",
  },
];

export const HomePage = () => {
  return (
    <HomeWorkspaceSection>
      <HomeHeroSection>
        <p>Front Office</p>
        <h1>LowCode Home</h1>
      </HomeHeroSection>

      <HomeSummaryGridSection aria-label="Platform capabilities">
        {summaryCards.map((item) => (
          <HomeSummaryCardArticle key={item.title}>
            <h2>{item.title}</h2>
            <p>{item.description}</p>
          </HomeSummaryCardArticle>
        ))}
      </HomeSummaryGridSection>
    </HomeWorkspaceSection>
  );
};
