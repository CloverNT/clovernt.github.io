import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import {
  Tab,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from 'fumadocs-ui/components/tabs';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import { File, Files, Folder } from 'fumadocs-ui/components/files';
import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';
import { Banner } from 'fumadocs-ui/components/banner';
import { ApiPageToolbar } from '@/components/api-page-toolbar';
import { EventTable } from '@/components/event-table';
import { PlatformMatrix } from '@/components/platform-matrix';
import { PrivateNotice } from '@/components/private-notice';
import { StructTable } from '@/components/struct-table';
import { TypeTable } from '@/components/type-table';

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Tabs,
    Tab,
    TabsList,
    TabsTrigger,
    TabsContent,
    Steps,
    Step,
    Files,
    File,
    Folder,
    Accordions,
    Accordion,
    TypeTable,
    StructTable,
    EventTable,
    ApiPageToolbar,
    Banner,
    PlatformMatrix,
    PrivateNotice,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
