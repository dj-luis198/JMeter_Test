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

    var data = {"OkPercent": 96.58119658119658, "KoPercent": 3.4188034188034186};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7656916514320536, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.19166666666666668, 500, 1500, "see books"], "isController": true}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/d3c518b9-dd3b-4c0a-ad0b-873a16787462"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=79fa9562-8b3b-4fa0-8d58-183504366461"], "isController": false}, {"data": [0.4375, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.4375, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9a0c29dd-9390-461a-8f3d-77d51ee4f026"], "isController": false}, {"data": [0.631578947368421, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a434f5d4-2a3d-4a0b-a6e1-fdfcd4826f5a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/b212e82f-8609-4305-9cf3-60367bdce7f0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2203129c-ae81-4db4-b63c-fcf8abb3bd76"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.7058823529411765, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7058823529411765, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.5625, 500, 1500, "deleteBooks"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/9722fa45-90e7-4691-b14b-a75c6613393e"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/91bd8480-0bbd-4ca0-a907-01478278bcae"], "isController": false}, {"data": [0.8928571428571429, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.7916666666666666, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.0625, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2b84a58f-c0d5-42cc-b5d3-a17597cecf63"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/c6741c7f-ad84-448a-9208-54bd9c6e38bd"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d3c518b9-dd3b-4c0a-ad0b-873a16787462"], "isController": false}, {"data": [0.7058823529411765, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9aee267d-8071-4d5a-a184-ffbe953e8ee1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=3f727d1b-cedc-4107-ad68-6670c1b758cc"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/7eb0f549-1625-4c44-9285-1478a965b5f8"], "isController": false}, {"data": [0.2222222222222222, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.38, 500, 1500, "register"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/9a0c29dd-9390-461a-8f3d-77d51ee4f026"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=91bd8480-0bbd-4ca0-a907-01478278bcae"], "isController": false}, {"data": [0.925, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.48333333333333334, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.38, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [0.46875, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.4166666666666667, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=9722fa45-90e7-4691-b14b-a75c6613393e"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/2b84a58f-c0d5-42cc-b5d3-a17597cecf63"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/2203129c-ae81-4db4-b63c-fcf8abb3bd76"], "isController": false}, {"data": [0.22131147540983606, 500, 1500, "addBook"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b212e82f-8609-4305-9cf3-60367bdce7f0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/a434f5d4-2a3d-4a0b-a6e1-fdfcd4826f5a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5083333333333333, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.8736263736263736, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/323c844e-ac7f-4498-adb6-29fa3a3397ce"], "isController": false}, {"data": [0.9772727272727273, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/9aee267d-8071-4d5a-a184-ffbe953e8ee1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7eb0f549-1625-4c44-9285-1478a965b5f8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/3f727d1b-cedc-4107-ad68-6670c1b758cc"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/79fa9562-8b3b-4fa0-8d58-183504366461"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/a8d8c587-5b82-4e32-8ae3-c0eedf23a30b"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.975, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.975, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/7ceb71bb-b688-45dc-a7af-353dd61cfeba"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1404, 48, 3.4188034188034186, 334.23931623931617, 98, 2087, 116.0, 861.0, 1011.0, 1420.2000000000025, 5.464204401720212, 767.1285136410517, 3.9974204109828952], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 60, 0, 0.0, 1563.166666666667, 1213, 2150, 1545.0, 1905.6, 1917.95, 2150.0, 0.25600873843160515, 308.0635527359334, 1.2587929667999336], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/d3c518b9-dd3b-4c0a-ad0b-873a16787462", 3, 0, 0.0, 756.0, 226, 1318, 724.0, 1318.0, 1318.0, 1318.0, 0.055637982195845696, 0.02517473803783383, 0.0356793049888724], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=79fa9562-8b3b-4fa0-8d58-183504366461", 1, 0, 0.0, 447.0, 447, 447, 447.0, 447.0, 447.0, 447.0, 2.237136465324385, 0.4041701621923937, 1.5424007270693512], "isController": false}, {"data": ["deleteBook", 16, 4, 25.0, 573.5624999999999, 110, 1990, 521.0, 1233.3000000000006, 1990.0, 1990.0, 0.08096920134004028, 0.01694106580771839, 0.054065128336184126], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 16, 4, 25.0, 573.5624999999999, 110, 1990, 521.0, 1233.3000000000006, 1990.0, 1990.0, 0.08046387423496458, 0.016835336967618318, 0.05372770899234084], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 14, 0, 0.0, 124.64285714285717, 105, 335, 109.0, 224.5, 335.0, 335.0, 0.09332711152589827, 0.04499700019998667, 0.052105901273248455], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 14, 0, 0.0, 110.42857142857143, 105, 114, 111.5, 114.0, 114.0, 114.0, 0.09332089054792694, 0.06935273213571523, 0.04684271263831489], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 14, 0, 0.0, 201.9285714285714, 105, 775, 109.0, 762.0, 775.0, 775.0, 0.09332400093324, 3.9416110472286108, 0.053809723194347236], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 14, 0, 0.0, 247.14285714285717, 104, 988, 109.5, 878.0, 988.0, 988.0, 0.09332586726395221, 12.017957834206596, 0.05371966076047249], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9a0c29dd-9390-461a-8f3d-77d51ee4f026", 1, 0, 0.0, 257.0, 257, 257, 257.0, 257.0, 257.0, 257.0, 3.8910505836575875, 0.7029730058365758, 2.6826969844357977], "isController": false}, {"data": ["goToProfile", 19, 6, 31.57894736842105, 269.47368421052636, 105, 1910, 207.0, 232.0, 1910.0, 1910.0, 0.0897920604914934, 0.12353331019612476, 0.05802147329867675], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a434f5d4-2a3d-4a0b-a6e1-fdfcd4826f5a", 1, 0, 0.0, 224.0, 224, 224, 224.0, 224.0, 224.0, 224.0, 4.464285714285714, 0.8065359933035714, 3.077915736607143], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 16, 0, 0.0, 126.18749999999999, 103, 343, 110.0, 195.30000000000015, 343.0, 343.0, 0.08835190564016478, 0.06565996112516152, 0.04434851513578584], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 8, 0, 0.0, 693.25, 519, 871, 749.0, 871.0, 871.0, 871.0, 0.05308736188991008, 15.609447061946316, 0.030276386077839345], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 16, 0, 0.0, 137.18750000000003, 101, 340, 108.5, 334.4, 340.0, 340.0, 0.08835580884220758, 0.02364208166285632, 0.0503904222303215], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b212e82f-8609-4305-9cf3-60367bdce7f0", 3, 0, 0.0, 328.6666666666667, 207, 568, 211.0, 568.0, 568.0, 568.0, 0.05445832123148417, 0.035011453265683994, 0.03492281667513796], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 8, 0, 0.0, 842.5, 703, 1083, 764.5, 1083.0, 1083.0, 1083.0, 0.053013134003949476, 47.701311163903355, 0.030182282347951703], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 8, 0, 0.0, 215.25, 101, 338, 209.5, 338.0, 338.0, 338.0, 0.05315438025314773, 0.09405833693232783, 0.02943216172220192], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 14, 0, 0.0, 124.92857142857142, 100, 326, 111.0, 220.0, 326.0, 326.0, 0.08283239456619491, 0.061558058852416345, 0.04157797930373456], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2203129c-ae81-4db4-b63c-fcf8abb3bd76", 1, 0, 0.0, 563.0, 563, 563, 563.0, 563.0, 563.0, 563.0, 1.7761989342806395, 0.32089531527531084, 1.2246059058614567], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 14, 0, 0.0, 123.85714285714288, 99, 330, 109.0, 221.5, 330.0, 330.0, 0.08283043426813395, 0.031049857265412376, 0.04674234188261744], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 14, 0, 0.0, 229.2857142857143, 103, 972, 111.0, 651.0, 972.0, 972.0, 0.08273155972627673, 5.3379918926764836, 0.048129269539421586], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 14, 0, 0.0, 284.7142857142857, 108, 753, 315.5, 585.5, 753.0, 753.0, 0.08267928116270692, 1.7571538801681932, 0.04817959785388209], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 8, 0, 0.0, 110.0, 102, 136, 107.0, 136.0, 136.0, 136.0, 0.05323325481428248, 0.03956104190787985, 0.029891720232629322], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 17, 0, 0.0, 619.9999999999999, 103, 1133, 945.0, 1097.8, 1133.0, 1133.0, 0.08798169980644026, 46.57805165496165, 0.04727601217770233], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 16, 0, 0.0, 177.875, 107, 337, 111.0, 333.5, 337.0, 337.0, 0.08824421586741306, 0.023784573808013677, 0.05187794721892838], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 17, 0, 0.0, 485.82352941176464, 105, 881, 729.0, 807.4, 881.0, 881.0, 0.087978057237489, 15.22651115251255, 0.047359970954303166], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 16, 0, 0.0, 171.0, 104, 425, 111.0, 364.80000000000007, 425.0, 425.0, 0.08824567596187786, 0.023784967349099892, 0.051964983012707376], "isController": false}, {"data": ["deleteBooks", 16, 4, 25.0, 401.75000000000006, 109, 760, 423.0, 739.0, 760.0, 760.0, 0.08057287312793965, 0.016858142644200262, 0.05411522802123095], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/9722fa45-90e7-4691-b14b-a75c6613393e", 3, 0, 0.0, 316.0, 207, 459, 282.0, 459.0, 459.0, 459.0, 0.035959150405139764, 0.029977664123555643, 0.02305974163350434], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/91bd8480-0bbd-4ca0-a907-01478278bcae", 3, 0, 0.0, 352.0, 206, 644, 206.0, 644.0, 644.0, 644.0, 0.021446187940093647, 0.025348668102369805, 0.01375292651106266], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 14, 0, 0.0, 427.00000000000006, 211, 1084, 430.5, 870.0, 1084.0, 1084.0, 0.08262804395811937, 7.179758001271882, 0.1843223246219767], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 24, 0, 0.0, 487.5, 136, 1274, 477.5, 994.0, 1207.0, 1274.0, 0.09867528430816291, 0.06061206428694772, 0.04461587561980413], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 17, 0, 0.0, 110.3529411764706, 103, 117, 110.0, 116.2, 117.0, 117.0, 0.08798124446882617, 0.06538449906325851, 0.04416246060251626], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 17, 0, 0.0, 135.64705882352942, 103, 346, 109.0, 336.4, 346.0, 346.0, 0.087978057237489, 0.10126977889044145, 0.0458286433266056], "isController": false}, {"data": ["login", 24, 0, 0.0, 2266.6666666666665, 1256, 3717, 2174.0, 3115.0, 3589.75, 3717.0, 0.09865013728810772, 39.4726109711284, 0.20336957013202678], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2b84a58f-c0d5-42cc-b5d3-a17597cecf63", 1, 0, 0.0, 399.0, 399, 399, 399.0, 399.0, 399.0, 399.0, 2.506265664160401, 0.45279213659147866, 1.727952694235589], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 16, 0, 0.0, 113.875, 106, 128, 114.0, 121.0, 128.0, 128.0, 0.09110320284697508, 0.07375444839857652, 0.03238434163701068], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c6741c7f-ad84-448a-9208-54bd9c6e38bd", 2, 0, 0.0, 221.5, 218, 225, 221.5, 225.0, 225.0, 225.0, 0.01749689430126153, 0.02959435637674313, 0.010875755100344688], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d3c518b9-dd3b-4c0a-ad0b-873a16787462", 1, 0, 0.0, 216.0, 216, 216, 216.0, 216.0, 216.0, 216.0, 4.62962962962963, 0.8364076967592593, 3.191912615740741], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 17, 0, 0.0, 733.5294117647059, 215, 1240, 1053.0, 1208.0, 1240.0, 1240.0, 0.0879298216576323, 61.93531052319537, 0.18452230669663175], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9aee267d-8071-4d5a-a184-ffbe953e8ee1", 1, 0, 0.0, 655.0, 655, 655, 655.0, 655.0, 655.0, 655.0, 1.5267175572519083, 0.2758229961832061, 1.0526001908396947], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=3f727d1b-cedc-4107-ad68-6670c1b758cc", 1, 0, 0.0, 760.0, 760, 760, 760.0, 760.0, 760.0, 760.0, 1.3157894736842104, 0.2377158717105263, 0.9071751644736842], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7eb0f549-1625-4c44-9285-1478a965b5f8", 3, 0, 0.0, 382.0, 207, 506, 433.0, 506.0, 506.0, 506.0, 0.05256886521342959, 0.032701530411088524, 0.03371115379897666], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 18, 10, 55.55555555555556, 491.83333333333326, 105, 1189, 115.0, 1098.1000000000001, 1189.0, 1189.0, 0.10533831154390852, 56.025099961668566, 0.14414295213544168], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 14, 0, 0.0, 376.2142857142857, 216, 1098, 222.5, 992.5, 1098.0, 1098.0, 0.09325251448744422, 16.061366607273698, 0.2063185863917938], "isController": false}, {"data": ["register", 25, 9, 36.0, 724.3199999999999, 123, 1491, 670.0, 1327.2, 1449.6, 1491.0, 0.10116092274947296, 0.03151794999413267, 0.045640963193609864], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/9a0c29dd-9390-461a-8f3d-77d51ee4f026", 3, 0, 0.0, 390.33333333333337, 217, 731, 223.0, 731.0, 731.0, 731.0, 0.06408065618591935, 0.03012124594155844, 0.04109338954630895], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 22, 0, 0.0, 126.90909090909089, 105, 419, 113.0, 118.4, 373.9999999999994, 419.0, 0.11072469311644716, 0.08596301858161667, 0.03935916825623707], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 16, 0, 0.0, 341.25, 214, 683, 239.5, 582.2, 683.0, 683.0, 0.08818779591139331, 0.13667385948377067, 0.19833641990619022], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=91bd8480-0bbd-4ca0-a907-01478278bcae", 1, 0, 0.0, 730.0, 730, 730, 730.0, 730.0, 730.0, 730.0, 1.36986301369863, 0.2474850171232877, 0.9444563356164384], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 20, 0, 0.0, 392.04999999999995, 210, 943, 432.0, 749.1000000000003, 933.8999999999999, 943.0, 0.10246426558737641, 6.280003818394897, 0.22913371266458324], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 11, 0, 0.0, 111.81818181818183, 100, 139, 110.0, 134.20000000000002, 139.0, 139.0, 0.04852891220237439, 0.03606494354102237, 0.024359239132832455], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 11, 0, 0.0, 107.90909090909093, 104, 111, 108.0, 110.8, 111.0, 111.0, 0.048536192556313015, 0.012987223398857195, 0.027680797317272268], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 11, 0, 0.0, 165.63636363636365, 102, 329, 111.0, 325.40000000000003, 329.0, 329.0, 0.048492970723471036, 0.013070371015310554, 0.028508562866728093], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 11, 0, 0.0, 150.00000000000003, 98, 339, 111.0, 339.0, 339.0, 339.0, 0.04848655820370525, 0.013068642640842433, 0.028552143160970968], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 4, 4, 100.0, 112.0, 109, 115, 112.0, 115.0, 115.0, 115.0, 0.03355395055825385, 0.009895794012297524, 0.020741846390014345], "isController": false}, {"data": ["https://demoqa.com/books", 60, 0, 0.0, 1008.0166666666667, 793, 1661, 894.0, 1365.4, 1452.7, 1661.0, 0.25477274271349953, 304.79677362167945, 0.5030766462565391], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 25, 9, 36.0, 724.3199999999999, 123, 1491, 670.0, 1327.2, 1449.6, 1491.0, 0.10087926366207868, 0.03143019558471639, 0.045513886535039405], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 7, 0, 0.0, 171.85714285714283, 103, 338, 109.0, 338.0, 338.0, 338.0, 0.06613694126094803, 0.017825972449239898, 0.03894587459018717], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 7, 0, 0.0, 142.0, 106, 337, 111.0, 337.0, 337.0, 337.0, 0.06613694126094803, 0.017825972449239898, 0.03888128773348703], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 22, 0, 0.0, 175.45454545454544, 103, 341, 111.5, 330.3, 339.79999999999995, 341.0, 0.10673290575484422, 0.028767853504235354, 0.06274727467228146], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 22, 0, 0.0, 183.36363636363637, 100, 470, 109.5, 337.2, 450.34999999999974, 470.0, 0.10673497705197993, 0.02876841178354147, 0.06285272574447646], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 22, 0, 0.0, 109.86363636363637, 104, 118, 109.0, 117.0, 117.85, 118.0, 0.10672876340173676, 0.07931698139523602, 0.053572836316887404], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 7, 0, 0.0, 135.85714285714283, 100, 316, 106.0, 316.0, 316.0, 316.0, 0.06613694126094803, 0.01769679873583961, 0.03771872431288442], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 22, 0, 0.0, 147.54545454545456, 103, 331, 110.0, 324.2, 330.25, 331.0, 0.10661859137455597, 0.028528802770144857, 0.06080591539330145], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 7, 0, 0.0, 139.71428571428572, 105, 323, 110.0, 323.0, 323.0, 323.0, 0.06614069069778429, 0.04915338439552133, 0.03319952638541126], "isController": false}, {"data": ["deleteAccount", 16, 4, 25.0, 507.875, 106, 1199, 537.0, 879.1000000000004, 1199.0, 1199.0, 0.07915580335719552, 0.016020547115018328, 0.05385918553625583], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 7, 0, 0.0, 146.57142857142856, 110, 330, 116.0, 330.0, 330.0, 330.0, 0.06656966515458428, 0.0523976075337841, 0.023663435660418626], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 24, 0, 0.0, 1120.0416666666667, 782, 1833, 979.0, 1807.0, 1831.25, 1833.0, 0.09723094374784776, 0.05032460955699151, 0.04472243604026981], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 7, 0, 0.0, 314.7142857142857, 215, 661, 221.0, 661.0, 661.0, 661.0, 0.06606952401627197, 0.10239485802131214, 0.14859190801706482], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=9722fa45-90e7-4691-b14b-a75c6613393e", 1, 0, 0.0, 673.0, 673, 673, 673.0, 673.0, 673.0, 673.0, 1.4858841010401187, 0.2684458580980683, 1.0244474368499257], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2b84a58f-c0d5-42cc-b5d3-a17597cecf63", 3, 0, 0.0, 942.0, 204, 2087, 535.0, 2087.0, 2087.0, 2087.0, 0.0805845062855915, 0.03646239053937896, 0.05167691321048673], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2203129c-ae81-4db4-b63c-fcf8abb3bd76", 3, 0, 0.0, 320.3333333333333, 208, 539, 214.0, 539.0, 539.0, 539.0, 0.022597848684805206, 0.03115295871749676, 0.014491458954774172], "isController": false}, {"data": ["addBook", 61, 21, 34.42622950819672, 993.9672131147545, 546, 2291, 867.0, 1651.8, 1730.6999999999998, 2291.0, 0.26526813825253526, 73.91262401149568, 0.9640218876111083], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b212e82f-8609-4305-9cf3-60367bdce7f0", 1, 0, 0.0, 601.0, 601, 601, 601.0, 601.0, 601.0, 601.0, 1.663893510815308, 0.3006057612312812, 1.1471765806988352], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a434f5d4-2a3d-4a0b-a6e1-fdfcd4826f5a", 3, 0, 0.0, 940.6666666666666, 220, 1910, 692.0, 1910.0, 1910.0, 1910.0, 0.06299874002519949, 0.028505289269214616, 0.040399582633347336], "isController": false}, {"data": ["https://demoqa.com/books-0", 60, 0, 0.0, 181.1333333333333, 104, 453, 113.0, 434.8, 447.84999999999997, 453.0, 0.25557690095969127, 0.1899355679983643, 0.123545474585007], "isController": false}, {"data": ["https://demoqa.com/books-3", 60, 0, 0.0, 638.1000000000001, 491, 964, 557.5, 784.3, 869.8, 964.0, 0.2552702673956051, 75.05793438490502, 0.12838299580931312], "isController": false}, {"data": ["https://demoqa.com/books-1", 60, 0, 0.0, 150.15000000000003, 101, 352, 111.0, 323.9, 333.95, 352.0, 0.25572504443222643, 0.45251345753046324, 0.12436628137426638], "isController": false}, {"data": ["https://demoqa.com/books-2", 60, 0, 0.0, 820.5833333333331, 682, 1244, 769.0, 1006.3, 1039.6999999999998, 1244.0, 0.25531263031582174, 229.73075354990937, 0.12815497263899644], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 20, 0, 0.0, 110.75, 106, 117, 110.0, 115.0, 116.9, 117.0, 0.1007186274065457, 0.07524389645117915, 0.035802324585920545], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 182, 21, 11.538461538461538, 164.82967032967036, 100, 1069, 114.0, 306.3000000000002, 331.0, 998.4499999999989, 0.7450802189389567, 1.661514335885847, 0.354789443195821], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 11, 0, 0.0, 113.9090909090909, 107, 120, 114.0, 119.4, 120.0, 120.0, 0.0492029128124385, 0.0381034275979138, 0.017490097913796496], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 14, 0, 0.0, 113.35714285714286, 106, 132, 113.0, 124.0, 132.0, 132.0, 0.09526077637532747, 0.07730635270302452, 0.033862229102167185], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 11, 0, 0.0, 283.0909090909091, 209, 449, 227.0, 448.2, 449.0, 449.0, 0.04845644206371582, 0.07509802104991894, 0.10897967389915773], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/323c844e-ac7f-4498-adb6-29fa3a3397ce", 1, 0, 0.0, 205.0, 205, 205, 205.0, 205.0, 205.0, 205.0, 4.878048780487805, 1.557736280487805, 2.9106326219512195], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 22, 0, 0.0, 326.09090909090907, 209, 589, 233.5, 447.8, 567.9999999999997, 589.0, 0.1065576549566262, 0.16514355314078688, 0.23965066344249034], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 14, 0, 0.0, 111.64285714285714, 103, 116, 112.0, 116.0, 116.0, 116.0, 0.08115800884622296, 0.06728823194379228, 0.02884913595705582], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9aee267d-8071-4d5a-a184-ffbe953e8ee1", 3, 0, 0.0, 760.0, 222, 1316, 742.0, 1316.0, 1316.0, 1316.0, 0.024675313993370567, 0.02474760495233552, 0.015823687684550787], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7eb0f549-1625-4c44-9285-1478a965b5f8", 1, 0, 0.0, 455.0, 455, 455, 455.0, 455.0, 455.0, 455.0, 2.197802197802198, 0.39706387362637363, 1.5152815934065933], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 17, 0, 0.0, 128.05882352941174, 107, 347, 114.0, 168.59999999999985, 347.0, 347.0, 0.08893678687083763, 0.06904760308819914, 0.031614248457993065], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3f727d1b-cedc-4107-ad68-6670c1b758cc", 3, 0, 0.0, 574.3333333333333, 232, 1199, 292.0, 1199.0, 1199.0, 1199.0, 0.03333444448148272, 0.027789554790715248, 0.021376580608242497], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/79fa9562-8b3b-4fa0-8d58-183504366461", 3, 0, 0.0, 296.3333333333333, 199, 419, 271.0, 419.0, 419.0, 419.0, 0.03403289846851957, 0.028371827141236528, 0.02182448241633579], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a8d8c587-5b82-4e32-8ae3-c0eedf23a30b", 1, 0, 0.0, 209.0, 209, 209, 209.0, 209.0, 209.0, 209.0, 4.784688995215311, 1.5279231459330145, 2.854926734449761], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 20, 0, 0.0, 131.95000000000002, 104, 330, 112.0, 297.7000000000004, 329.34999999999997, 330.0, 0.10252151670331812, 0.0761903068468995, 0.051460995688970224], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 20, 0, 0.0, 161.69999999999996, 102, 325, 110.0, 324.9, 325.0, 325.0, 0.10252361887869918, 0.03513236119583549, 0.05803998228904484], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 20, 0, 0.0, 210.3, 103, 768, 111.5, 411.0000000000002, 750.5999999999997, 768.0, 0.10252677230341772, 4.638940957715396, 0.05983398352394769], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 20, 0, 0.0, 226.0, 102, 832, 113.0, 420.6000000000002, 811.8999999999996, 832.0, 0.10252887469433579, 1.5335976709284502, 0.05993533632034121], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7ceb71bb-b688-45dc-a7af-353dd61cfeba", 1, 0, 0.0, 279.0, 279, 279, 279.0, 279.0, 279.0, 279.0, 3.5842293906810037, 1.144573252688172, 2.1386368727598564], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 9, 18.75, 0.6410256410256411], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 6, 12.5, 0.42735042735042733], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 4, 8.333333333333334, 0.2849002849002849], "isController": false}, {"data": ["401/Unauthorized", 29, 60.416666666666664, 2.0655270655270654], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1404, 48, "401/Unauthorized", 29, "406/Not Acceptable", 9, "Test failed: code expected to contain /200/", 6, "Test failed: code expected to contain /204/", 4, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 16, 4, "401/Unauthorized", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 18, 10, "Test failed: code expected to contain /200/", 6, "Test failed: code expected to contain /204/", 4, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 4, 4, "401/Unauthorized", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 25, 9, "406/Not Acceptable", 9, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 182, 21, "401/Unauthorized", 21, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
