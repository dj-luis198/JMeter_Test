/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 98.09885931558935, "KoPercent": 1.9011406844106464};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7838899803536346, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.13793103448275862, 500, 1500, "see books"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=87bd93cb-1773-4b64-9821-196edd6c38bf"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/047ff199-3638-4246-bfcb-0bdf533db7e6"], "isController": false}, {"data": [0.5, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c031181c-41f6-4c4f-b6b7-c8ee08bbf08f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/288ff1dd-2356-408c-b2d8-598b5b6ba956"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ed1b0bef-3674-4c1f-8a4d-1228610b0011"], "isController": false}, {"data": [0.7857142857142857, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=3c9fb6e8-d8c7-4ac2-bd20-df5bbf0772e6"], "isController": false}, {"data": [0.7222222222222222, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7222222222222222, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.7142857142857143, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.9117647058823529, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e93143f4-719b-40bc-92ac-95f563788f05"], "isController": false}, {"data": [0.8095238095238095, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.023809523809523808, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d078c1cc-7343-4169-ada1-ff76ef1e9519"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c0c9e14a-6afb-41c1-857f-8de75068f948"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6f3a6653-a596-41f3-a5bb-df100fd619a6"], "isController": false}, {"data": [0.6944444444444444, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/a0e3d6f4-7bd9-4d67-8679-d9ab881fbce1"], "isController": false}, {"data": [0.9, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.3, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/72e355bf-6896-4511-a930-61f8f109ed1a"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/e1e27742-e3b5-4aca-845a-e62a5926d87e"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/3c9fb6e8-d8c7-4ac2-bd20-df5bbf0772e6"], "isController": false}, {"data": [0.8846153846153846, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.47413793103448276, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/87bd93cb-1773-4b64-9821-196edd6c38bf"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/c031181c-41f6-4c4f-b6b7-c8ee08bbf08f"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.6538461538461539, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/ed1b0bef-3674-4c1f-8a4d-1228610b0011"], "isController": false}, {"data": [0.42857142857142855, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/cc017770-c656-4076-ae92-b8567529e6c8"], "isController": false}, {"data": [0.2982456140350877, 500, 1500, "addBook"], "isController": true}, {"data": [0.9827586206896551, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e93143f4-719b-40bc-92ac-95f563788f05"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.936046511627907, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=047ff199-3638-4246-bfcb-0bdf533db7e6"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a0e3d6f4-7bd9-4d67-8679-d9ab881fbce1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/c0c9e14a-6afb-41c1-857f-8de75068f948"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e4ce8c6b-da73-403e-adda-552ef0fc2bf2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/d078c1cc-7343-4169-ada1-ff76ef1e9519"], "isController": false}, {"data": [0.9583333333333334, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=288ff1dd-2356-408c-b2d8-598b5b6ba956"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/6f3a6653-a596-41f3-a5bb-df100fd619a6"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e1e27742-e3b5-4aca-845a-e62a5926d87e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9615384615384616, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1315, 25, 1.9011406844106464, 343.8768060836493, 101, 2554, 120.0, 881.4000000000001, 1037.0000000000005, 1459.239999999999, 5.127685210820001, 731.070793007241, 3.757155819971456], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 58, 0, 0.0, 1624.9310344827588, 1292, 2243, 1591.5, 1922.4, 1984.4499999999998, 2243.0, 0.2528389895159005, 304.251728221245, 1.2432073361450773], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=87bd93cb-1773-4b64-9821-196edd6c38bf", 1, 0, 0.0, 640.0, 640, 640, 640.0, 640.0, 640.0, 640.0, 1.5625, 0.28228759765625, 1.0772705078125], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/047ff199-3638-4246-bfcb-0bdf533db7e6", 3, 0, 0.0, 294.0, 212, 450, 220.0, 450.0, 450.0, 450.0, 0.06261871464651736, 0.028333337681855184, 0.04015588146277318], "isController": false}, {"data": ["deleteBook", 14, 2, 14.285714285714286, 625.2142857142858, 106, 1636, 587.0, 1369.5, 1636.0, 1636.0, 0.08667013347200556, 0.017072855533268948, 0.05831613472872248], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 2, 14.285714285714286, 625.2142857142858, 106, 1636, 587.0, 1369.5, 1636.0, 1636.0, 0.0855014046659338, 0.01684263161109075, 0.057529753725418346], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c031181c-41f6-4c4f-b6b7-c8ee08bbf08f", 1, 0, 0.0, 210.0, 210, 210, 210.0, 210.0, 210.0, 210.0, 4.761904761904763, 0.8603050595238095, 3.283110119047619], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 15, 0, 0.0, 170.06666666666666, 108, 337, 113.0, 335.8, 337.0, 337.0, 0.06823764898553361, 0.03192420218815394, 0.038152664680192884], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 15, 0, 0.0, 126.66666666666667, 106, 328, 112.0, 202.00000000000006, 328.0, 328.0, 0.06823920114641858, 0.05071292194572709, 0.03425288026294839], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 15, 0, 0.0, 228.99999999999997, 106, 787, 111.0, 653.2, 787.0, 787.0, 0.06823392408748499, 2.691010919702318, 0.03939887192265003], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 15, 0, 0.0, 244.26666666666668, 104, 1017, 110.0, 998.4, 1017.0, 1017.0, 0.06823733856182984, 8.202616773988836, 0.03933420544442979], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/288ff1dd-2356-408c-b2d8-598b5b6ba956", 3, 0, 0.0, 973.6666666666666, 241, 2183, 497.0, 2183.0, 2183.0, 2183.0, 0.026530594196874695, 0.026608320547060853, 0.017013434429636442], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ed1b0bef-3674-4c1f-8a4d-1228610b0011", 1, 0, 0.0, 485.0, 485, 485, 485.0, 485.0, 485.0, 485.0, 2.061855670103093, 0.3725032216494846, 1.4215528350515465], "isController": false}, {"data": ["goToProfile", 14, 2, 14.285714285714286, 358.92857142857144, 105, 1753, 264.0, 1068.5, 1753.0, 1753.0, 0.08665564901986272, 0.15631987578841167, 0.05600943386007589], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 16, 0, 0.0, 125.6875, 106, 334, 112.5, 181.40000000000015, 334.0, 334.0, 0.09161599157132877, 0.06808571248611445, 0.04598693326920214], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 16, 0, 0.0, 132.68749999999997, 105, 453, 112.5, 215.70000000000024, 453.0, 453.0, 0.09161704076958314, 0.024514715987173617, 0.05225034356390289], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 6, 0, 0.0, 714.6666666666667, 540, 1089, 664.5, 1089.0, 1089.0, 1089.0, 0.06233766233766233, 18.329342532467532, 0.03555194805194805], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 6, 0, 0.0, 897.5, 760, 1090, 874.5, 1090.0, 1090.0, 1090.0, 0.06204500330906684, 55.82820304098073, 0.035324450126158174], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 6, 0, 0.0, 179.83333333333334, 101, 329, 110.5, 329.0, 329.0, 329.0, 0.062491537604282756, 0.11058072865132847, 0.03460224787268391], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 17, 0, 0.0, 151.58823529411765, 108, 342, 114.0, 336.4, 342.0, 342.0, 0.10735237469767678, 0.07978042689934768, 0.05388585995566979], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 17, 0, 0.0, 175.76470588235293, 110, 341, 112.0, 337.8, 341.0, 341.0, 0.10750852163134696, 0.028766928639637757, 0.061313453742877555], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 17, 0, 0.0, 150.41176470588235, 104, 340, 113.0, 334.4, 340.0, 340.0, 0.1075139610040539, 0.028978372301873907, 0.06320644973089888], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 17, 0, 0.0, 230.82352941176472, 107, 344, 326.0, 341.6, 344.0, 344.0, 0.1075098814229249, 0.028977272727272727, 0.06330904150197629], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 6, 0, 0.0, 111.5, 101, 117, 112.0, 117.0, 117.0, 117.0, 0.06263113393667992, 0.046545207935364666, 0.035168849622647415], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=3c9fb6e8-d8c7-4ac2-bd20-df5bbf0772e6", 1, 0, 0.0, 489.0, 489, 489, 489.0, 489.0, 489.0, 489.0, 2.044989775051125, 0.36945616053169733, 1.409924591002045], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 18, 0, 0.0, 603.8333333333334, 108, 1096, 849.5, 1041.1000000000001, 1096.0, 1096.0, 0.09837301955983539, 49.187459779781065, 0.05313594741415588], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 16, 0, 0.0, 164.375, 104, 339, 110.5, 336.2, 339.0, 339.0, 0.09161756537772205, 0.024693796918214144, 0.05386110777088737], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 18, 0, 0.0, 457.3333333333334, 107, 879, 553.5, 863.7, 879.0, 879.0, 0.09837301955983539, 16.081192069221814, 0.053232014816069775], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 16, 0, 0.0, 217.625, 107, 441, 113.0, 387.1000000000001, 441.0, 441.0, 0.09161756537772205, 0.024693796918214144, 0.05395057804957655], "isController": false}, {"data": ["deleteBooks", 14, 2, 14.285714285714286, 400.2857142857143, 106, 640, 461.5, 637.5, 640.0, 640.0, 0.08574858514834506, 0.01689132285567288, 0.05824635338829409], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 17, 0, 0.0, 395.70588235294116, 219, 684, 440.0, 676.0, 684.0, 684.0, 0.1072758250773017, 0.1662565765602322, 0.24126584487600178], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e93143f4-719b-40bc-92ac-95f563788f05", 3, 0, 0.0, 343.0, 228, 497, 304.0, 497.0, 497.0, 497.0, 0.026389866291344124, 0.022000145694053484, 0.016923188995425754], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 21, 0, 0.0, 442.952380952381, 117, 1104, 438.0, 747.2000000000002, 1072.4999999999995, 1104.0, 0.09600833901001687, 0.05897387230205138, 0.04341002047034943], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 18, 0, 0.0, 125.55555555555556, 103, 330, 112.5, 162.60000000000025, 330.0, 330.0, 0.09836925632842215, 0.07310449615813404, 0.049376755617977525], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 18, 0, 0.0, 171.27777777777777, 108, 341, 112.5, 334.7, 341.0, 341.0, 0.09837355718782792, 0.108407318446135, 0.05151375726871284], "isController": false}, {"data": ["login", 21, 0, 0.0, 2349.095238095238, 1251, 3704, 2352.0, 3318.8, 3665.9999999999995, 3704.0, 0.09443295260365141, 32.40689149766166, 0.18721912520235634], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 16, 0, 0.0, 133.0, 107, 420, 114.5, 210.00000000000023, 420.0, 420.0, 0.09007335348724618, 0.07292071293059285, 0.03201826237241954], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d078c1cc-7343-4169-ada1-ff76ef1e9519", 1, 0, 0.0, 496.0, 496, 496, 496.0, 496.0, 496.0, 496.0, 2.0161290322580645, 0.3642420614919355, 1.3900264616935485], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c0c9e14a-6afb-41c1-857f-8de75068f948", 1, 0, 0.0, 221.0, 221, 221, 221.0, 221.0, 221.0, 221.0, 4.524886877828055, 0.8174844457013575, 3.1196973981900453], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6f3a6653-a596-41f3-a5bb-df100fd619a6", 1, 0, 0.0, 635.0, 635, 635, 635.0, 635.0, 635.0, 635.0, 1.574803149606299, 0.28451033464566927, 1.0857529527559056], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 18, 0, 0.0, 732.1666666666667, 220, 1213, 963.5, 1152.7, 1213.0, 1213.0, 0.09831015762395272, 65.40834216304194, 0.20712764003735787], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a0e3d6f4-7bd9-4d67-8679-d9ab881fbce1", 3, 0, 0.0, 433.3333333333333, 381, 522, 397.0, 522.0, 522.0, 522.0, 0.017541295132290604, 0.020733217000438533, 0.011248812308142083], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 15, 0, 0.0, 417.8666666666666, 220, 1136, 231.0, 1114.4, 1136.0, 1136.0, 0.06819886789879288, 10.97020970441474, 0.1510542763531792], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 4, 40.0, 651.1, 104, 1192, 891.0, 1186.1, 1192.0, 1192.0, 0.0847235048419483, 60.824327930797836, 0.13707998322474604], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/72e355bf-6896-4511-a930-61f8f109ed1a", 1, 0, 0.0, 238.0, 238, 238, 238.0, 238.0, 238.0, 238.0, 4.201680672268908, 1.341747636554622, 2.5070575105042017], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e1e27742-e3b5-4aca-845a-e62a5926d87e", 3, 0, 0.0, 505.0, 215, 1004, 296.0, 1004.0, 1004.0, 1004.0, 0.023273133494693725, 0.0275080558981878, 0.014924502924657109], "isController": false}, {"data": ["register", 21, 6, 28.571428571428573, 771.0476190476192, 186, 1562, 832.0, 1281.4, 1537.7999999999997, 1562.0, 0.09615780870090801, 0.030210293693421434, 0.04338369884747998], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 13, 0, 0.0, 141.61538461538464, 105, 325, 117.0, 290.2, 325.0, 325.0, 0.07619762146193929, 0.05915733306859544, 0.02708587325404873], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 16, 0, 0.0, 379.18749999999994, 221, 788, 433.0, 622.8000000000002, 788.0, 788.0, 0.09155622696788665, 0.14189426972464464, 0.20591210029984663], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3c9fb6e8-d8c7-4ac2-bd20-df5bbf0772e6", 3, 0, 0.0, 307.0, 209, 496, 216.0, 496.0, 496.0, 496.0, 0.021096007932098985, 0.024934767187972464, 0.013528364461665039], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 13, 0, 0.0, 489.7692307692307, 223, 1311, 444.0, 1078.6, 1311.0, 1311.0, 0.06644348470522092, 6.209630791444123, 0.14812524756586848], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 12, 0, 0.0, 134.5, 105, 341, 113.0, 285.5000000000002, 341.0, 341.0, 0.06525675815301622, 0.04849647749457553, 0.03275583368227572], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 12, 0, 0.0, 164.50000000000003, 103, 328, 113.0, 327.1, 328.0, 328.0, 0.0652581776653887, 0.017461660820621585, 0.03721755444979199], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 12, 0, 0.0, 145.0, 108, 319, 113.0, 315.40000000000003, 319.0, 319.0, 0.06525853255313131, 0.01758921385221118, 0.03836487948924322], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 12, 0, 0.0, 147.5, 104, 335, 113.0, 331.7, 335.0, 335.0, 0.06525782278150594, 0.017589022546577772, 0.03842819056371883], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, 100.0, 108.5, 106, 111, 108.5, 111.0, 111.0, 111.0, 0.9970089730807576, 0.2940397557328016, 0.6163151171485544], "isController": false}, {"data": ["https://demoqa.com/books", 58, 0, 0.0, 1043.7758620689656, 846, 1769, 903.0, 1451.1, 1532.6499999999999, 1769.0, 0.24934332426239517, 298.30130158290024, 0.49235566568219047], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/87bd93cb-1773-4b64-9821-196edd6c38bf", 3, 0, 0.0, 1030.0, 446, 1753, 891.0, 1753.0, 1753.0, 1753.0, 0.017508331047523445, 0.02413664778198626, 0.01122767323034544], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 21, 6, 28.571428571428573, 771.0476190476192, 186, 1562, 832.0, 1281.4, 1537.7999999999997, 1562.0, 0.09466580716124291, 0.029741545441841384, 0.042710549715326396], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 11, 0, 0.0, 132.9090909090909, 110, 337, 111.0, 293.8000000000002, 337.0, 337.0, 0.06891453344860855, 0.018574620343570273, 0.04058150748975679], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 11, 0, 0.0, 111.54545454545455, 109, 117, 111.0, 116.4, 117.0, 117.0, 0.06891626047840414, 0.01857508583206987, 0.04051522344531181], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 13, 0, 0.0, 223.2307692307692, 107, 713, 111.0, 562.5999999999999, 713.0, 713.0, 0.07569581926167462, 5.258158453548969, 0.044000469459648306], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 13, 0, 0.0, 178.3076923076923, 104, 784, 112.0, 596.7999999999998, 784.0, 784.0, 0.07578230658023596, 1.7328940570640767, 0.04412474897110945], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 13, 0, 0.0, 112.76923076923077, 109, 118, 113.0, 116.8, 118.0, 118.0, 0.07577921434442236, 0.0563163887852592, 0.03803761345022763], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 11, 0, 0.0, 131.0909090909091, 108, 331, 110.0, 288.20000000000016, 331.0, 331.0, 0.06891626047840414, 0.018440483760822985, 0.03930380480408987], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 13, 0, 0.0, 127.61538461538461, 107, 323, 111.0, 240.5999999999999, 323.0, 323.0, 0.07568656447039783, 0.028996505318436665, 0.04267603312160502], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 11, 0, 0.0, 112.9090909090909, 110, 117, 113.0, 116.6, 117.0, 117.0, 0.06891885118540425, 0.051218013429777956, 0.03459403272392361], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c031181c-41f6-4c4f-b6b7-c8ee08bbf08f", 2, 0, 0.0, 370.5, 357, 384, 370.5, 384.0, 384.0, 384.0, 0.05557562453108067, 0.03188542911329091, 0.03454480958401645], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 11, 0, 0.0, 148.45454545454544, 112, 466, 116.0, 400.0000000000002, 466.0, 466.0, 0.07042614218397869, 0.0554330767580926, 0.025034292729461175], "isController": false}, {"data": ["deleteAccount", 13, 2, 15.384615384615385, 490.2307692307693, 104, 1004, 497.0, 877.9999999999999, 1004.0, 1004.0, 0.08107619291144609, 0.015731656121564398, 0.05517346992073243], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/ed1b0bef-3674-4c1f-8a4d-1228610b0011", 3, 0, 0.0, 331.0, 205, 551, 237.0, 551.0, 551.0, 551.0, 0.05061753391374772, 0.0325421970962408, 0.032459811787136396], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 21, 0, 0.0, 1189.4761904761906, 769, 2554, 1059.0, 1994.4, 2499.5999999999995, 2554.0, 0.09438838573386969, 0.04885336370991303, 0.04341497039126233], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 11, 0, 0.0, 246.9090909090909, 223, 449, 227.0, 405.8000000000002, 449.0, 449.0, 0.06886664287637184, 0.10672984594218958, 0.1548826938909027], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/cc017770-c656-4076-ae92-b8567529e6c8", 1, 0, 0.0, 383.0, 383, 383, 383.0, 383.0, 383.0, 383.0, 2.6109660574412534, 0.8337752937336814, 1.557910411227154], "isController": false}, {"data": ["addBook", 57, 11, 19.29824561403509, 1022.5789473684214, 567, 1770, 893.0, 1615.2, 1638.1999999999998, 1770.0, 0.2797285161138348, 83.2895490727245, 1.017303524456615], "isController": true}, {"data": ["https://demoqa.com/books-0", 58, 0, 0.0, 195.29310344827587, 109, 623, 115.0, 452.5, 474.1999999999998, 623.0, 0.2501682165594106, 0.18591602812667138, 0.12093092499698073], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e93143f4-719b-40bc-92ac-95f563788f05", 1, 0, 0.0, 551.0, 551, 551, 551.0, 551.0, 551.0, 551.0, 1.8148820326678765, 0.32788396098003625, 1.2512760889292196], "isController": false}, {"data": ["https://demoqa.com/books-3", 58, 0, 0.0, 628.4137931034481, 511, 947, 558.5, 788.3000000000001, 907.2, 947.0, 0.2500355654036997, 73.51875819082024, 0.12575030877236848], "isController": false}, {"data": ["https://demoqa.com/books-1", 58, 0, 0.0, 171.08620689655177, 108, 356, 114.0, 340.3, 345.45, 356.0, 0.25049342886634446, 0.4432559502986486, 0.12182199958539018], "isController": false}, {"data": ["https://demoqa.com/books-2", 58, 0, 0.0, 846.0344827586202, 730, 1146, 782.5, 1014.8, 1088.8999999999999, 1146.0, 0.250039877049357, 224.9863208922328, 0.12550829765954052], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 13, 0, 0.0, 113.9230769230769, 110, 117, 114.0, 117.0, 117.0, 117.0, 0.06919973171796319, 0.05169706519945492, 0.024598342134119728], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 172, 11, 6.395348837209302, 159.8255813953488, 105, 420, 116.0, 300.10000000000025, 343.35, 399.5600000000003, 0.7264096359082866, 1.6096757130006207, 0.3463899328387835], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 12, 0, 0.0, 133.0, 112, 333, 115.0, 268.2000000000002, 333.0, 333.0, 0.06663890045814244, 0.0516061016243232, 0.023688046647230322], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=047ff199-3638-4246-bfcb-0bdf533db7e6", 1, 0, 0.0, 276.0, 276, 276, 276.0, 276.0, 276.0, 276.0, 3.6231884057971016, 0.6545799365942029, 2.4980185688405796], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 15, 0, 0.0, 114.20000000000002, 108, 118, 114.0, 117.4, 118.0, 118.0, 0.06721905794730922, 0.05454984097091207, 0.023894274504707574], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a0e3d6f4-7bd9-4d67-8679-d9ab881fbce1", 1, 0, 0.0, 433.0, 433, 433, 433.0, 433.0, 433.0, 433.0, 2.3094688221709005, 0.417238019630485, 1.5922704965357968], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c0c9e14a-6afb-41c1-857f-8de75068f948", 3, 0, 0.0, 379.3333333333333, 207, 499, 432.0, 499.0, 499.0, 499.0, 0.06330315882762551, 0.02938486474225064, 0.04059479911797599], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e4ce8c6b-da73-403e-adda-552ef0fc2bf2", 1, 0, 0.0, 450.0, 450, 450, 450.0, 450.0, 450.0, 450.0, 2.2222222222222223, 0.7096354166666666, 1.3259548611111112], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d078c1cc-7343-4169-ada1-ff76ef1e9519", 3, 0, 0.0, 788.3333333333334, 287, 1569, 509.0, 1569.0, 1569.0, 1569.0, 0.038168424534663285, 0.024538619289049476, 0.02447649620224176], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 12, 0, 0.0, 320.1666666666667, 223, 666, 230.0, 598.8000000000002, 666.0, 666.0, 0.06521668242736492, 0.10107312012912903, 0.14667384729513808], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 13, 0, 0.0, 359.9230769230769, 221, 897, 229.0, 718.9999999999998, 897.0, 897.0, 0.07563680370503974, 7.068813854916974, 0.16862029924537744], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=288ff1dd-2356-408c-b2d8-598b5b6ba956", 1, 0, 0.0, 513.0, 513, 513, 513.0, 513.0, 513.0, 513.0, 1.949317738791423, 0.35217166179337234, 1.3439632066276803], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 17, 0, 0.0, 116.17647058823529, 107, 129, 116.0, 128.2, 129.0, 129.0, 0.10844810758052273, 0.08991449544517947, 0.03854991324151393], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 18, 0, 0.0, 127.33333333333334, 109, 341, 115.5, 144.8000000000003, 341.0, 341.0, 0.09874809361319274, 0.07666477970946116, 0.035101861401564606], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6f3a6653-a596-41f3-a5bb-df100fd619a6", 3, 0, 0.0, 657.0, 293, 989, 689.0, 989.0, 989.0, 989.0, 0.028721051573434943, 0.02394355894517151, 0.01841812226551655], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e1e27742-e3b5-4aca-845a-e62a5926d87e", 1, 0, 0.0, 438.0, 438, 438, 438.0, 438.0, 438.0, 438.0, 2.28310502283105, 0.4124750285388128, 1.574093892694064], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 13, 0, 0.0, 149.23076923076923, 104, 393, 111.0, 367.0, 393.0, 393.0, 0.0665519924642667, 0.049459049087213824, 0.03340598059241512], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 13, 0, 0.0, 160.92307692307693, 103, 339, 111.0, 333.0, 339.0, 339.0, 0.06648120116188683, 0.025469811142249315, 0.03748556910465164], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 13, 0, 0.0, 260.5384615384615, 103, 982, 113.0, 725.5999999999998, 982.0, 982.0, 0.06655301459558804, 4.623059763647207, 0.038685939523787585], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 13, 0, 0.0, 282.84615384615387, 108, 710, 322.0, 605.5999999999999, 710.0, 710.0, 0.06655335531300555, 1.5218580576915202, 0.03875113108707227], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 6, 24.0, 0.45627376425855515], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 8.0, 0.1520912547528517], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 2, 8.0, 0.1520912547528517], "isController": false}, {"data": ["401/Unauthorized", 15, 60.0, 1.1406844106463878], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1315, 25, "401/Unauthorized", 15, "406/Not Acceptable", 6, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 4, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 21, 6, "406/Not Acceptable", 6, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 172, 11, "401/Unauthorized", 11, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
