<?php

declare(strict_types=1);

namespace JVelletti\JvEvents\EventListener;

use TYPO3\CMS\Frontend\ContentObject\Event\ModifyRecordsAfterFetchingContentEvent;

final class ExcludeNestedUpcounts
{
    public function __invoke(ModifyRecordsAfterFetchingContentEvent $event): void
    {
        if (($event->getConfiguration()['table'] ?? '') !== 'tt_content') {
            return;
        }

        $event->setRecords(array_filter(
            $event->getRecords(),
            static fn(array $record): bool => ($record['CType'] ?? '') !== 'jve_upcount'
                || (int)($record['foreign_table_parent_uid'] ?? 0) <= 0
        ));
    }
}
