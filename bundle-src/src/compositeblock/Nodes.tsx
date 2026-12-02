/**
 * The copied nodes, drawn on the canvas and in Aurora's view. Plone blocks
 * draw with their own view, their settings live in the composite block's
 * sidebar. Unformatted text elements are typed in place on the canvas;
 * formatted ones, and every other element, are drawn as they are.
 */
import { Component, Suspense, createElement, type ReactNode } from 'react';
import config from '@plone/registry';

import { PLONE_BLOCK, TEXT_ELEMENTS, plainTextOf, type PlateNode } from './data';
import InlineField from './InlineField';
import { translate } from '../i18n';

type ChangeNode = (path: string, node: PlateNode) => void;

type NodesProps = {
  nodes: PlateNode[];
  path: string;
  onChangeNode?: ChangeNode;
  /** Names drawn above copied Plone blocks on the canvas, by path. */
  labels?: Record<string, string>;
};

type NodeProps = { node: PlateNode; path: string; onChangeNode?: ChangeNode; labels?: Record<string, string> };

const MARK_TAGS: Array<[string, string]> = [
  ['bold', 'strong'],
  ['italic', 'em'],
  ['underline', 'u'],
  ['strikethrough', 's'],
  ['code', 'code'],
];

function Leaf({ leaf }: { leaf: PlateNode }) {
  let content: ReactNode = leaf.text ?? '';
  for (const [mark, tag] of MARK_TAGS) {
    if (leaf[mark]) content = createElement(tag, null, content);
  }
  return <>{content}</>;
}

class FallbackOnError extends Component<{ fallback: ReactNode; children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function PloneBlock({ node, label }: { node: PlateNode; label?: string }) {
  const { type: _type, children: _children, id: _id, ...data } = node;
  const blockType = String(node['@type'] ?? '');
  const View = (config as any).blocks?.blocksConfig?.[blockType]?.view;
  const notice = (
    <p className="compositeblock-notice">
      {translate('compositeblock.note.unknown_block', { type: blockType })}
    </p>
  );
  return (
    <div className={`block block-${blockType.replace(/[^A-Za-z0-9_-]+/g, '-')}`}>
      {label && (
        <p className="compositeblock-child-label" contentEditable={false}>
          {label}
        </p>
      )}
      {View ? (
        <FallbackOnError fallback={notice}>
          {/* A block's view may be React.lazy (contract §1). */}
          <Suspense fallback={null}>
            <View data={data} isEditMode />
          </Suspense>
        </FallbackOnError>
      ) : (
        notice
      )}
    </div>
  );
}

function TextElement({ node, path, onChangeNode }: { node: PlateNode; path: string; onChangeNode?: ChangeNode }) {
  const tag = node.type === 'blockquote' ? 'blockquote' : String(node.type);
  const text = plainTextOf(node);
  const editable = onChangeNode && text !== null;
  return (
    <div className={`block block-${tag}`}>
      {createElement(
        tag,
        null,
        editable ? (
          <InlineField
            label={translate('compositeblock.field.text')}
            value={text}
            onChange={(typed) => onChangeNode(path, { ...node, children: [{ text: typed }] })}
          />
        ) : (
          <Nodes nodes={node.children ?? []} path={`${path}.children`} />
        ),
      )}
    </div>
  );
}

function Node({ node, path, onChangeNode, labels }: NodeProps) {
  if (typeof node.type !== 'string') return <Leaf leaf={node} />;
  if (node.type === PLONE_BLOCK) return <PloneBlock node={node} label={labels?.[path]} />;
  if (TEXT_ELEMENTS.includes(node.type)) {
    return <TextElement node={node} path={path} onChangeNode={onChangeNode} />;
  }
  if (node.type === 'a') {
    return (
      <a href={String(node.url ?? '')}>
        <Nodes nodes={node.children ?? []} path={`${path}.children`} />
      </a>
    );
  }
  return (
    <div className={`compositeblock-node compositeblock-node-${node.type}`}>
      <Nodes nodes={node.children ?? []} path={`${path}.children`} onChangeNode={onChangeNode} labels={labels} />
    </div>
  );
}

export function Nodes({ nodes, path, onChangeNode, labels }: NodesProps) {
  return (
    <>
      {nodes.map((node, index) => (
        <Node
          key={node.id ?? index}
          node={node}
          path={`${path}.${index}`}
          onChangeNode={onChangeNode}
          labels={labels}
        />
      ))}
    </>
  );
}

export default Nodes;
