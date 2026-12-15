// Original: https://github.com/eea/volto-searchlib/blob/master/searchlib/components/Result/HorizontalCardItem.jsx
// We need custom href for results.
import { FormattedMessage } from 'react-intl';
import React from 'react';
import { Label } from 'semantic-ui-react';
import {
  SegmentedBreadcrumb,
  StringList,
  DateTime,
} from '@eeacms/search/components';
import { useAppConfig } from '@eeacms/search/lib/hocs';

import ExternalLink from '@eeacms/search/components/Result/ExternalLink';
import ResultContext from '@eeacms/search/components/Result/ResultContext';
import ContentClusters from '@eeacms/search/components/Result/ContentClusters';

const getBreadcrumbHref = (href, isObservatory) => {
  // It's only cosmetic. We don't want to show ++aq...
  if (isObservatory) {
    return href.replace(/\/metadata\//, '/observatory/');
  }
  return href;
};

const ExtraContent = ({ result, isObservatory }) => {
  const sourceTitle = isObservatory ? 'Health Observatory' : 'Climate-ADAPT';

  return (
    <div>
      <div className="result-bottom">
        <div className="result-info">
          <DateTime format="DATE_MED" value={result.issued} />
        </div>
        <div className="result-info">
          <span className="result-info-title">
            <FormattedMessage id="Topics:" defaultMessage="Topics:" />{' '}
          </span>
          <StringList value={result.tags} />
        </div>
      </div>
      <div>
        <div className="result-info result-source">
          <span className="result-info-title">
            <FormattedMessage id="Source:" defaultMessage="Source:" />{' '}
          </span>
          <ExternalLink href={result.href}>
            <strong title={result.source} className="source">
              {sourceTitle}
            </strong>
            <SegmentedBreadcrumb
              href={getBreadcrumbHref(result.href, isObservatory)}
              short
              maxChars={40}
            />
          </ExternalLink>
        </div>
      </div>
    </div>
  );
};

const ClusterHorizontalCardItem = (props) => {
  const { result, children } = props;
  const { registry } = useAppConfig();
  const clusters = result.clusterInfo;

  const UniversalCard = registry.resolve['UniversalCard'].component;

  const isObservatory =
    result.cca_include_in_search_observatory?.raw === 'true';

  const item = {
    '@id': result.href,
    title: (
      <ExternalLink href={result.href} title={result.title}>
        {result.title}
        {result.isNew && (
          <Label className="new-item">
            <FormattedMessage id="New" defaultMessage="New" />
          </Label>
        )}
        {result.isExpired && (
          <Label className="archived-item">
            <FormattedMessage id="Archived" defaultMessage="Archived" />
          </Label>
        )}
      </ExternalLink>
    ),
    meta: <ContentClusters clusters={clusters} item={result} />,
    description: children ?? <ResultContext {...props} />,
    preview_image_url: result.hasImage ? result.thumbUrl : undefined,
    extra: <ExtraContent result={result} isObservatory={isObservatory} />,
  };

  const itemModel = {
    hasImage: result.hasImage,
    hasDescription: true,
    imageOnRightSide: true,
    '@type': 'searchItem',
  };

  return <UniversalCard item={item} itemModel={itemModel} />;
};

export default ClusterHorizontalCardItem;
