import { Tab } from 'semantic-ui-react';
import AccordionList from './AccordionList';
// import { Callout } from '@eeacms/volto-eea-design-system/ui';

export default function MenuGoodPractices(props) {
  const dataJsonString = props.dataJson;
  const dataJson = JSON.parse(dataJsonString);
  let panesGoodPractices = [];
  if (dataJson?.Cooperation_Experience) {
    if (dataJson?.Cooperation_Experience?.DescribeSynergiesAdaptation) {
      panesGoodPractices.push({
        menuItem: 'International frameworks',
        render: () => (
          <>
            <p>
              Overview of the country’s involvement in international and
              regional cooperation frameworks that support climate adaptation.
            </p>
            <div className="styled-dividerBlock secondary has--theme--secondary styled">
              <div className="ui divider secondary divider-spacing-s"></div>
            </div>
            <div
              dangerouslySetInnerHTML={{
                __html:
                  dataJson.Cooperation_Experience.DescribeSynergiesAdaptation,
              }}
            />
          </>
        ),
      });
    }
    if (dataJson?.Cooperation_Experience?.DescribeDetailShareInformation) {
      panesGoodPractices.push({
        menuItem: 'Science',
        render: () => (
          <>
            <p>
              Overview of cooperation in research, knowledge exchange and
              scientific activities related to climate adaptation.
            </p>
            <div className="styled-dividerBlock secondary has--theme--secondary styled">
              <div className="ui divider secondary divider-spacing-s"></div>
            </div>
            <div
              dangerouslySetInnerHTML={{
                __html:
                  dataJson.Cooperation_Experience
                    .DescribeDetailShareInformation,
              }}
            />
          </>
        ),
      });
    }
    if (dataJson?.Cooperation_Experience?.DescribeDetailCooperationEnhance) {
      panesGoodPractices.push({
        menuItem: 'Policy',
        render: () => (
          <>
            <p>
              Overview of collaboration on policy development, governance and
              shared adaptation initiatives.
            </p>
            <div className="styled-dividerBlock secondary has--theme--secondary styled">
              <div className="ui divider secondary divider-spacing-s"></div>
            </div>
            <div
              dangerouslySetInnerHTML={{
                __html:
                  dataJson.Cooperation_Experience
                    .DescribeDetailCooperationEnhance,
              }}
            />
          </>
        ),
      });
    }
  }

  let elements = [];
  Object.entries(
    dataJson?.Cooperation_Experience?.AvailableGoodPractices ?? [],
  ).forEach(([key, data]) => {
    elements.push({
      Title: data.Title,
      Text: data.DescribeGoodPractice,
    });
  });
  return (
    <>
      <div class="eea callout gray">
        <p>
          This section highlights examples of national adaptation good practices
          as well as cooperation activities that support knowledge exchange,
          coordination and synergies at national and international levels.
        </p>
      </div>
      <div>
        <h2 id="cooperation">Cooperation and experience</h2>
        <p>
          Overview of cooperation activities, including scientific
          collaboration, international partnerships and policy-level synergies
          that support climate adaptation.
        </p>
        <Tab
          className="secondary menu"
          panes={panesGoodPractices}
          grid={{ paneWidth: 8, tabWidth: 4 }}
          menu={{
            tabular: true,
            vertical: false,
            inverted: false,
            pointing: true,
            fluid: true,
            className: 'secondary',
            tabIndex: 0,
          }}
        />
      </div>
      <h2 id="good_practices">Good practices and lessons learnt</h2>
      <div className="styled-dividerBlock tertiary has--theme--tertiary styled">
        <div className="ui fitted divider tertiary divider-spacing-s"></div>
      </div>
      <p>
        Overview of reported good practices and lessons learnt. The number and
        type of practices may vary depending on national experience and
        priorities.
      </p>
      <AccordionList elements={elements} />
    </>
  );
}
