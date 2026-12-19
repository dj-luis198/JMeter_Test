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

    var data = {"OkPercent": 97.99554565701558, "KoPercent": 2.0044543429844097};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.819551282051282, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.45614035087719296, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/41a1d2cd-9f5d-43d1-824f-2b8a3161fd7e"], "isController": false}, {"data": [0.7692307692307693, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.7692307692307693, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "https://demoqa.com/Account/v1/User/8ed51891-a5c0-47df-a060-80ec43d57c27"], "isController": false}, {"data": [0.8846153846153846, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=68ad776b-3e6f-4c42-9413-c57ea14e1e05"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.7777777777777778, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6641b244-e0bb-4db1-a055-8531e312e1f8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8c9d4eea-94df-4578-95c4-ee5b8321dfa7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=df1cf50d-ed87-44ec-89cf-c803ad1348e7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7368421052631579, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.8157894736842105, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.7692307692307693, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=822b4bf1-3e01-40ed-9b9f-1ed18faf5833"], "isController": false}, {"data": [0.9583333333333334, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.7727272727272727, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.045454545454545456, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/fbe8e488-2bf0-4350-8c90-d7365c9810b1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/68ad776b-3e6f-4c42-9413-c57ea14e1e05"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/af50a1a4-85aa-4579-afde-8ece8f2197b5"], "isController": false}, {"data": [0.7105263157894737, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/ba4363cd-3876-48f0-9301-46b669f645da"], "isController": false}, {"data": [0.9473684210526315, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.45, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.2727272727272727, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8ed51891-a5c0-47df-a060-80ec43d57c27"], "isController": false}, {"data": [0.95, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7c0c7eb8-161e-4d46-afc8-fa71c7ea3ae9"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/0151fd2f-e456-4e32-9ed8-37f538bd2275"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=cefcb0a4-02cc-43eb-a6b6-84fd97dc1aee"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.2727272727272727, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9411764705882353, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.7083333333333334, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.4318181818181818, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.8571428571428571, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/822b4bf1-3e01-40ed-9b9f-1ed18faf5833"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=41a1d2cd-9f5d-43d1-824f-2b8a3161fd7e"], "isController": false}, {"data": [0.36885245901639346, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.7894736842105263, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9078212290502793, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/df1cf50d-ed87-44ec-89cf-c803ad1348e7"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=fbe8e488-2bf0-4350-8c90-d7365c9810b1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=af50a1a4-85aa-4579-afde-8ece8f2197b5"], "isController": false}, {"data": [0.9545454545454546, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.9117647058823529, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/6641b244-e0bb-4db1-a055-8531e312e1f8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=0151fd2f-e456-4e32-9ed8-37f538bd2275"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/7c0c7eb8-161e-4d46-afc8-fa71c7ea3ae9"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ba4363cd-3876-48f0-9301-46b669f645da"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/cefcb0a4-02cc-43eb-a6b6-84fd97dc1aee"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.975, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1347, 27, 2.0044543429844097, 285.2204899777282, 84, 2833, 95.0, 697.0, 855.0, 1334.159999999999, 5.217997636986964, 735.615093836555, 3.8339720045904437], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 57, 0, 0.0, 1267.1403508771932, 1023, 1612, 1224.0, 1485.2, 1581.8999999999999, 1612.0, 0.25709259843940285, 309.3672785888661, 1.2641222979906184], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/41a1d2cd-9f5d-43d1-824f-2b8a3161fd7e", 3, 0, 0.0, 309.0, 201, 434, 292.0, 434.0, 434.0, 434.0, 0.02460973068751384, 0.02468182950788742, 0.01578163068177157], "isController": false}, {"data": ["deleteBook", 13, 1, 7.6923076923076925, 640.0000000000001, 101, 2833, 461.0, 1996.5999999999992, 2833.0, 2833.0, 0.08735032857162055, 0.0165487927176703, 0.059049399550481774], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 13, 1, 7.6923076923076925, 640.0000000000001, 101, 2833, 461.0, 1996.5999999999992, 2833.0, 2833.0, 0.08549650450829645, 0.01619757995567335, 0.05779620222882811], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 19, 0, 0.0, 114.05263157894737, 85, 264, 88.0, 256.0, 264.0, 264.0, 0.09293634838413038, 0.024867733844972387, 0.05300276118782436], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 19, 0, 0.0, 107.89473684210526, 86, 263, 89.0, 259.0, 263.0, 263.0, 0.09292407613905354, 0.06905783392755835, 0.046643530405735864], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 19, 0, 0.0, 141.47368421052633, 85, 263, 89.0, 262.0, 263.0, 263.0, 0.09293634838413038, 0.02504925015041014, 0.054727166089483026], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 19, 0, 0.0, 114.21052631578945, 85, 267, 87.0, 263.0, 267.0, 267.0, 0.09293634838413038, 0.02504925015041014, 0.05463640793676415], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8ed51891-a5c0-47df-a060-80ec43d57c27", 3, 0, 0.0, 1169.3333333333333, 521, 1533, 1454.0, 1533.0, 1533.0, 1533.0, 0.018381114018050253, 0.021725854492037913, 0.011787368038918944], "isController": false}, {"data": ["goToProfile", 13, 1, 7.6923076923076925, 315.53846153846155, 90, 1454, 198.0, 1032.3999999999996, 1454.0, 1454.0, 0.08708000643052355, 0.18971562098092276, 0.05628932206540378], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=68ad776b-3e6f-4c42-9413-c57ea14e1e05", 1, 0, 0.0, 768.0, 768, 768, 768.0, 768.0, 768.0, 768.0, 1.3020833333333333, 0.23523966471354166, 0.8977254231770833], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 13, 0, 0.0, 87.53846153846155, 86, 90, 87.0, 90.0, 90.0, 90.0, 0.07208326171214381, 0.0535696896122475, 0.03618241847660344], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 13, 0, 0.0, 89.07692307692308, 85, 115, 87.0, 105.39999999999999, 115.0, 115.0, 0.07207327079591068, 0.019285230662187035, 0.0411042872507928], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 9, 0, 0.0, 492.99999999999994, 424, 599, 438.0, 599.0, 599.0, 599.0, 0.07527097551184264, 22.132166032090527, 0.04292797822159775], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 9, 0, 0.0, 714.5555555555555, 586, 846, 758.0, 846.0, 846.0, 846.0, 0.07516913054372337, 67.63731579647958, 0.04279648740917063], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 9, 0, 0.0, 233.0, 86, 351, 258.0, 351.0, 351.0, 351.0, 0.07531695886857191, 0.13327571237290262, 0.04170382390476589], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 12, 0, 0.0, 102.08333333333334, 85, 257, 88.0, 207.20000000000016, 257.0, 257.0, 0.06535306996046139, 0.048568052968663206, 0.03280417769499722], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6641b244-e0bb-4db1-a055-8531e312e1f8", 1, 0, 0.0, 411.0, 411, 411, 411.0, 411.0, 411.0, 411.0, 2.4330900243309004, 0.43957192822384433, 1.6775015206812653], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 12, 0, 0.0, 115.75000000000001, 85, 257, 88.5, 256.7, 257.0, 257.0, 0.06529297501999597, 0.01747097183152236, 0.037237399816091456], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8c9d4eea-94df-4578-95c4-ee5b8321dfa7", 1, 0, 0.0, 362.0, 362, 362, 362.0, 362.0, 362.0, 362.0, 2.7624309392265194, 0.8821434737569062, 1.648286429558011], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 12, 0, 0.0, 132.41666666666669, 85, 266, 91.0, 265.4, 266.0, 266.0, 0.06529333028631125, 0.01759859292873233, 0.038385336750350954], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=df1cf50d-ed87-44ec-89cf-c803ad1348e7", 1, 0, 0.0, 187.0, 187, 187, 187.0, 187.0, 187.0, 187.0, 5.347593582887701, 0.9661179812834224, 3.6869151069518717], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 12, 0, 0.0, 178.91666666666666, 86, 344, 170.0, 320.30000000000007, 344.0, 344.0, 0.06535342588104588, 0.017614790569500646, 0.038484488092061196], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 9, 0, 0.0, 131.11111111111111, 85, 312, 89.0, 312.0, 312.0, 312.0, 0.07548309178743962, 0.05609632114281401, 0.04238552517361111], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 13, 0, 0.0, 90.00000000000001, 86, 113, 89.0, 104.19999999999999, 113.0, 113.0, 0.07207406996728946, 0.019426214170870988, 0.042371670039363526], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 19, 0, 0.0, 437.73684210526324, 85, 797, 593.0, 783.0, 797.0, 797.0, 0.11165108448461271, 52.88996115350261, 0.0605886179064834], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 13, 0, 0.0, 121.69230769230771, 85, 345, 87.0, 309.79999999999995, 345.0, 345.0, 0.07207406996728946, 0.019426214170870988, 0.04244205487331596], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 19, 0, 0.0, 343.3157894736842, 85, 615, 423.0, 610.0, 615.0, 615.0, 0.1116648643565753, 17.2948764193192, 0.060705143415886974], "isController": false}, {"data": ["deleteBooks", 13, 1, 7.6923076923076925, 525.0, 93, 1826, 434.0, 1402.7999999999997, 1826.0, 1826.0, 0.08570392589906715, 0.016236876586346705, 0.058618858572040744], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=822b4bf1-3e01-40ed-9b9f-1ed18faf5833", 1, 0, 0.0, 672.0, 672, 672, 672.0, 672.0, 672.0, 672.0, 1.488095238095238, 0.26884533110119047, 1.025971912202381], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 12, 0, 0.0, 312.25, 177, 516, 343.5, 491.7000000000001, 516.0, 516.0, 0.06526208164286414, 0.10114348004611853, 0.14677595119483994], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 22, 0, 0.0, 473.4545454545454, 91, 1021, 456.5, 685.6999999999999, 973.8999999999994, 1021.0, 0.1020479161351671, 0.0626837297353712, 0.04614080583064684], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 19, 0, 0.0, 96.3157894736842, 86, 256, 88.0, 90.0, 256.0, 256.0, 0.11166880208761887, 0.08298824061394333, 0.05605250417288682], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 19, 0, 0.0, 156.1052631578947, 86, 344, 88.0, 267.0, 344.0, 344.0, 0.11165830208859792, 0.11814339056311045, 0.05874457134965503], "isController": false}, {"data": ["login", 22, 0, 0.0, 2191.181818181818, 1335, 3091, 2224.5, 2812.7, 3051.9999999999995, 3091.0, 0.09782516863725094, 48.00628155000645, 0.21395781734262376], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/fbe8e488-2bf0-4350-8c90-d7365c9810b1", 3, 0, 0.0, 272.0, 192, 430, 194.0, 430.0, 430.0, 430.0, 0.02015817447571948, 0.027789670867406246, 0.01292695433501542], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 13, 0, 0.0, 93.3076923076923, 89, 103, 91.0, 103.0, 103.0, 103.0, 0.07189589474441009, 0.058204781975699185, 0.025556743834927023], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/68ad776b-3e6f-4c42-9413-c57ea14e1e05", 3, 0, 0.0, 280.3333333333333, 193, 444, 204.0, 444.0, 444.0, 444.0, 0.02016657591707504, 0.02780125293255625, 0.01293234197807221], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/af50a1a4-85aa-4579-afde-8ece8f2197b5", 3, 0, 0.0, 284.6666666666667, 195, 414, 245.0, 414.0, 414.0, 414.0, 0.03269754768392371, 0.02725860013623978, 0.02096815395095368], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 19, 0, 0.0, 540.5263157894738, 173, 884, 682.0, 872.0, 884.0, 884.0, 0.11159075558687927, 70.34578336526886, 0.23594309789152207], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ba4363cd-3876-48f0-9301-46b669f645da", 3, 0, 0.0, 283.0, 191, 465, 193.0, 465.0, 465.0, 465.0, 0.025463002257719535, 0.025537600897146448, 0.01632881329677978], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 19, 0, 0.0, 278.3157894736842, 173, 527, 201.0, 524.0, 527.0, 527.0, 0.09288455427635599, 0.14395291761384468, 0.20889953954926546], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 1, 10.0, 771.0, 90, 1070, 853.5, 1064.4, 1070.0, 1070.0, 0.08136828915035232, 87.61246305371121, 0.17038074765252487], "isController": false}, {"data": ["register", 22, 9, 40.90909090909091, 865.2727272727273, 220, 1851, 848.5, 1439.8, 1798.0499999999993, 1851.0, 0.09965663758504788, 0.030877278513122965, 0.04496227203544152], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 17, 0, 0.0, 89.94117647058825, 88, 95, 90.0, 94.2, 95.0, 95.0, 0.08183818184444006, 0.06353647906868148, 0.0290909162025158], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 13, 0, 0.0, 211.61538461538464, 174, 433, 178.0, 398.2, 433.0, 433.0, 0.0720369272371622, 0.11164316750525038, 0.1620127377218599], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8ed51891-a5c0-47df-a060-80ec43d57c27", 1, 0, 0.0, 495.0, 495, 495, 495.0, 495.0, 495.0, 495.0, 2.0202020202020203, 0.36497790404040403, 1.392834595959596], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 20, 0, 0.0, 296.2, 174, 844, 183.0, 511.20000000000016, 827.7999999999997, 844.0, 0.10232796111537477, 6.271649758569967, 0.22882890445126633], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 11, 0, 0.0, 103.72727272727273, 86, 257, 88.0, 223.80000000000013, 257.0, 257.0, 0.04939003309132217, 0.036704897639156416, 0.02479148145404257], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7c0c7eb8-161e-4d46-afc8-fa71c7ea3ae9", 1, 0, 0.0, 408.0, 408, 408, 408.0, 408.0, 408.0, 408.0, 2.450980392156863, 0.44280407475490197, 1.6898360906862746], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 11, 0, 0.0, 118.9090909090909, 86, 256, 88.0, 255.4, 256.0, 256.0, 0.04935324811672492, 0.013205849593733034, 0.02814677431656968], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 11, 0, 0.0, 87.36363636363636, 85, 94, 87.0, 93.0, 94.0, 94.0, 0.04939114192320126, 0.013312456221487842, 0.029036589294694496], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/0151fd2f-e456-4e32-9ed8-37f538bd2275", 3, 0, 0.0, 651.0, 177, 1566, 210.0, 1566.0, 1566.0, 1566.0, 0.030504235004626474, 0.025430125601187632, 0.01956163507783664], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 11, 0, 0.0, 119.0, 86, 264, 88.0, 262.2, 264.0, 264.0, 0.04939069838447516, 0.01331233667394057, 0.029084561646326678], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=cefcb0a4-02cc-43eb-a6b6-84fd97dc1aee", 1, 0, 0.0, 209.0, 209, 209, 209.0, 209.0, 209.0, 209.0, 4.784688995215311, 0.8644213516746412, 3.2988187799043063], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, 100.0, 93.0, 93, 93, 93.0, 93.0, 93.0, 93.0, 10.752688172043012, 3.1712029569892475, 6.646925403225807], "isController": false}, {"data": ["https://demoqa.com/books", 57, 0, 0.0, 826.5263157894738, 671, 1235, 704.0, 1119.4, 1221.1999999999998, 1235.0, 0.2632770136072646, 314.97083817355036, 0.5198692592909072], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 22, 9, 40.90909090909091, 865.2727272727273, 220, 1851, 848.5, 1439.8, 1798.0499999999993, 1851.0, 0.09841198836949228, 0.03049164057257884, 0.04440072131514202], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 7, 0, 0.0, 137.28571428571428, 86, 256, 87.0, 256.0, 256.0, 256.0, 0.03744717273845825, 0.010093183277162575, 0.02205141129032258], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 7, 0, 0.0, 135.71428571428572, 85, 264, 87.0, 264.0, 264.0, 264.0, 0.03744697241228047, 0.010093129282997469, 0.02201472401581332], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 17, 0, 0.0, 179.52941176470586, 85, 779, 87.0, 775.0, 779.0, 779.0, 0.08267879288962382, 8.771959654572866, 0.04777018031272037], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 17, 0, 0.0, 167.23529411764707, 84, 590, 87.0, 466.7999999999999, 590.0, 590.0, 0.08269166224833766, 2.880147555974959, 0.04785836955147069], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 17, 0, 0.0, 97.41176470588233, 85, 254, 88.0, 123.59999999999988, 254.0, 254.0, 0.08269246671628215, 0.06145406950301828, 0.04150774208219631], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 7, 0, 0.0, 114.28571428571429, 86, 264, 86.0, 264.0, 264.0, 264.0, 0.03744717273845825, 0.010020044267907773, 0.021356590702401968], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 17, 0, 0.0, 136.88235294117644, 84, 265, 86.0, 264.2, 265.0, 265.0, 0.08269407569912976, 0.03673919930245115, 0.04634440501612534], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 7, 0, 0.0, 138.14285714285714, 87, 266, 88.0, 266.0, 266.0, 266.0, 0.03744677208824599, 0.027829095272612504, 0.018796524270857852], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 7, 0, 0.0, 90.57142857142857, 88, 93, 91.0, 93.0, 93.0, 93.0, 0.037554252482604335, 0.029559304200174896, 0.01334936318717576], "isController": false}, {"data": ["deleteAccount", 12, 0, 0.0, 692.75, 414, 1566, 476.0, 1556.1000000000001, 1566.0, 1566.0, 0.10381161651988859, 0.018755028375175183, 0.07066083663511948], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 22, 0, 0.0, 1169.5, 806, 2363, 1185.5, 1629.8999999999999, 2255.5999999999985, 2363.0, 0.09759430049285121, 0.05051267505977651, 0.04488956594934856], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 7, 0, 0.0, 300.2857142857143, 174, 522, 176.0, 522.0, 522.0, 522.0, 0.037429151962356966, 0.05800787516041065, 0.08417904000908993], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/822b4bf1-3e01-40ed-9b9f-1ed18faf5833", 3, 0, 0.0, 332.0, 198, 595, 203.0, 595.0, 595.0, 595.0, 0.01852377835681737, 0.025536523874063004, 0.011878855261370513], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=41a1d2cd-9f5d-43d1-824f-2b8a3161fd7e", 1, 0, 0.0, 450.0, 450, 450, 450.0, 450.0, 450.0, 450.0, 2.2222222222222223, 0.4014756944444444, 1.5321180555555556], "isController": false}, {"data": ["addBook", 61, 15, 24.59016393442623, 838.0163934426229, 441, 2607, 732.0, 1260.6, 1390.6, 2607.0, 0.28692515016533476, 74.28507020552779, 1.0454091020536316], "isController": true}, {"data": ["https://demoqa.com/books-0", 57, 0, 0.0, 160.59649122807016, 86, 454, 90.0, 350.8, 356.5, 454.0, 0.26400377942252645, 0.19619812123099867, 0.12761901446694393], "isController": false}, {"data": ["https://demoqa.com/books-3", 57, 0, 0.0, 501.6842105263159, 420, 719, 432.0, 616.2, 672.1999999999998, 719.0, 0.2639634341179685, 77.61401404158119, 0.13275504743237673], "isController": false}, {"data": ["https://demoqa.com/books-1", 57, 0, 0.0, 131.3157894736842, 85, 352, 89.0, 259.0, 264.0, 352.0, 0.26416283553314546, 0.4674443925645113, 0.12846981649951802], "isController": false}, {"data": ["https://demoqa.com/books-2", 57, 0, 0.0, 658.280701754386, 583, 879, 596.0, 779.6, 855.1, 879.0, 0.2637496876648435, 237.3224325833241, 0.13238997994114218], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 20, 0, 0.0, 119.7, 86, 317, 91.0, 268.9, 314.59999999999997, 317.0, 0.09839130220888473, 0.07350522088847346, 0.03497503320706449], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 179, 15, 8.379888268156424, 146.2290502793297, 85, 1739, 91.0, 242.0, 348.0, 1175.799999999992, 0.7326667021402873, 1.567145520039867, 0.3518635674319418], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 11, 0, 0.0, 108.54545454545455, 86, 302, 89.0, 260.0000000000001, 302.0, 302.0, 0.05077430820005077, 0.03932033828382838, 0.0180486798679868], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/df1cf50d-ed87-44ec-89cf-c803ad1348e7", 3, 0, 0.0, 477.0, 267, 738, 426.0, 738.0, 738.0, 738.0, 0.07060484819957638, 0.03194685514238644, 0.04527719757590021], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 19, 0, 0.0, 90.36842105263156, 87, 94, 91.0, 93.0, 94.0, 94.0, 0.09136504181152835, 0.07414487279822271, 0.03247741720644172], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=fbe8e488-2bf0-4350-8c90-d7365c9810b1", 1, 0, 0.0, 1826.0, 1826, 1826, 1826.0, 1826.0, 1826.0, 1826.0, 0.547645125958379, 0.09893979326396495, 0.37757564348302297], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=af50a1a4-85aa-4579-afde-8ece8f2197b5", 1, 0, 0.0, 429.0, 429, 429, 429.0, 429.0, 429.0, 429.0, 2.331002331002331, 0.4211283508158508, 1.6071168414918415], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 11, 0, 0.0, 239.63636363636365, 174, 513, 179.0, 480.8000000000001, 513.0, 513.0, 0.04933310610205675, 0.0764566790859024, 0.11095131186819988], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 17, 0, 0.0, 329.58823529411757, 173, 870, 209.0, 864.4, 870.0, 870.0, 0.08264302103994088, 11.74475159847402, 0.1833784451809396], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6641b244-e0bb-4db1-a055-8531e312e1f8", 3, 0, 0.0, 464.0, 211, 781, 400.0, 781.0, 781.0, 781.0, 0.052077908551192584, 0.032396120846786794, 0.03339631505398743], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 12, 0, 0.0, 89.5, 88, 94, 89.0, 93.4, 94.0, 94.0, 0.06527060103345118, 0.05411595730214849, 0.0232016589611096], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=0151fd2f-e456-4e32-9ed8-37f538bd2275", 1, 0, 0.0, 434.0, 434, 434, 434.0, 434.0, 434.0, 434.0, 2.304147465437788, 0.4162766417050691, 1.5886016705069124], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7c0c7eb8-161e-4d46-afc8-fa71c7ea3ae9", 3, 0, 0.0, 421.3333333333333, 242, 596, 426.0, 596.0, 596.0, 596.0, 0.039328273095528374, 0.03278636308517193, 0.025220279296286098], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ba4363cd-3876-48f0-9301-46b669f645da", 1, 0, 0.0, 443.0, 443, 443, 443.0, 443.0, 443.0, 443.0, 2.257336343115124, 0.40781955417607224, 1.5563275959367946], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 19, 0, 0.0, 104.36842105263156, 86, 343, 90.0, 97.0, 343.0, 343.0, 0.1140045601824073, 0.08850939975099004, 0.040525058502340096], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/cefcb0a4-02cc-43eb-a6b6-84fd97dc1aee", 3, 0, 0.0, 524.3333333333334, 209, 877, 487.0, 877.0, 877.0, 877.0, 0.06586458241854747, 0.029802008320892245, 0.04223737869939404], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 20, 0, 0.0, 96.80000000000003, 86, 263, 88.0, 94.60000000000001, 254.59999999999988, 263.0, 0.10250785466436366, 0.07618015371052807, 0.05145413798582316], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 20, 0, 0.0, 133.9, 85, 343, 87.5, 260.7, 338.9, 343.0, 0.10237615045199071, 0.03508182733750345, 0.057956498454120126], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 20, 0, 0.0, 158.49999999999997, 85, 756, 87.0, 335.6000000000002, 735.3999999999996, 756.0, 0.10251100711938944, 4.6382276439510814, 0.05982478306108118], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 20, 0, 0.0, 148.7, 86, 464, 87.0, 263.8, 453.9999999999999, 464.0, 0.10251100711938944, 1.5333304128374534, 0.05992489146647121], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 9, 33.333333333333336, 0.6681514476614699], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 1, 3.7037037037037037, 0.07423904974016332], "isController": false}, {"data": ["401/Unauthorized", 17, 62.96296296296296, 1.2620638455827766], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1347, 27, "401/Unauthorized", 17, "406/Not Acceptable", 9, "Test failed: code expected to contain /200/", 1, "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 13, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 1, "Test failed: code expected to contain /200/", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 22, 9, "406/Not Acceptable", 9, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 179, 15, "401/Unauthorized", 15, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
