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

    var data = {"OkPercent": 97.85111281657713, "KoPercent": 2.1488871834228704};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7789855072463768, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.11607142857142858, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/ea07c497-28d1-42d2-802b-45ba51e76a04"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/dc7d295d-ce10-4dbe-992c-16f57f476109"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/59e3b5b6-9f2b-4b96-9842-93fe7ab1df71"], "isController": false}, {"data": [0.5714285714285714, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.5714285714285714, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9444444444444444, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e57f7a87-3204-4d21-9a8b-829f3f84dd83"], "isController": false}, {"data": [0.8571428571428571, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/ea46adf5-7964-4be0-afb7-64237fe86280"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.4166666666666667, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.95, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/5dae1b7b-2acd-4035-9548-ba8cc1e1bef0"], "isController": false}, {"data": [0.95, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.6764705882352942, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9411764705882353, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.6764705882352942, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.6428571428571429, 500, 1500, "deleteBooks"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/f28cbda8-30a4-4826-82b0-35d81a9b5fb8"], "isController": false}, {"data": [0.9, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/6214ef48-6eee-4a1f-b27b-183673caf8fe"], "isController": false}, {"data": [0.8095238095238095, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.11904761904761904, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/5159f7fe-bdd8-4c8b-860e-92f5e64482cc"], "isController": false}, {"data": [0.6470588235294118, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=186b0aa5-ed58-44e2-b4a5-50d554d928e5"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=890137ed-21da-45c4-9bec-9ed698ac189e"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/a3877572-591e-4839-8bf8-fba5fb50cf00"], "isController": false}, {"data": [0.8611111111111112, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.25, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/2158f1ee-be43-4815-9fde-58cf00521280"], "isController": false}, {"data": [0.3125, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.9117647058823529, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.9117647058823529, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f28cbda8-30a4-4826-82b0-35d81a9b5fb8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.4107142857142857, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=dc7d295d-ce10-4dbe-992c-16f57f476109"], "isController": false}, {"data": [0.3125, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ea46adf5-7964-4be0-afb7-64237fe86280"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.75, 500, 1500, "deleteAccount"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e57f7a87-3204-4d21-9a8b-829f3f84dd83"], "isController": false}, {"data": [0.47619047619047616, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=c4c501df-f4a0-4b9c-bd7a-0326c3ac6080"], "isController": false}, {"data": [0.2672413793103448, 500, 1500, "addBook"], "isController": true}, {"data": [0.9910714285714286, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6214ef48-6eee-4a1f-b27b-183673caf8fe"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ea07c497-28d1-42d2-802b-45ba51e76a04"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9186046511627907, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.8846153846153846, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5159f7fe-bdd8-4c8b-860e-92f5e64482cc"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/c4c501df-f4a0-4b9c-bd7a-0326c3ac6080"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a3877572-591e-4839-8bf8-fba5fb50cf00"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/186b0aa5-ed58-44e2-b4a5-50d554d928e5"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/2fc1dfb0-f656-481a-93de-30f8fe666f56"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/890137ed-21da-45c4-9bec-9ed698ac189e"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2158f1ee-be43-4815-9fde-58cf00521280"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1303, 28, 2.1488871834228704, 366.2072141212591, 108, 2584, 123.0, 918.2000000000003, 1205.0, 1694.8400000000001, 5.103099849217695, 715.4860013866587, 3.73333837164901], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 56, 0, 0.0, 1752.6964285714291, 1331, 2350, 1720.0, 2168.1, 2286.15, 2350.0, 0.23955374559392217, 288.2631840449185, 1.177883895571678], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/ea07c497-28d1-42d2-802b-45ba51e76a04", 3, 0, 0.0, 315.6666666666667, 209, 463, 275.0, 463.0, 463.0, 463.0, 0.020045436322330617, 0.023693027111452627, 0.012854658058265403], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/dc7d295d-ce10-4dbe-992c-16f57f476109", 3, 0, 0.0, 297.3333333333333, 207, 429, 256.0, 429.0, 429.0, 429.0, 0.02054696007725657, 0.024285811211106317, 0.01317627322662612], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/59e3b5b6-9f2b-4b96-9842-93fe7ab1df71", 1, 0, 0.0, 248.0, 248, 248, 248.0, 248.0, 248.0, 248.0, 4.032258064516129, 1.2876449092741935, 2.4059664818548385], "isController": false}, {"data": ["deleteBook", 14, 2, 14.285714285714286, 517.3571428571429, 112, 747, 545.5, 743.0, 747.0, 747.0, 0.09108356917471781, 0.017942243258189387, 0.06128572183728571], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 2, 14.285714285714286, 517.3571428571429, 112, 747, 545.5, 743.0, 747.0, 747.0, 0.08941516097922375, 0.017613589188429677, 0.060163130776059726], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 18, 0, 0.0, 169.33333333333334, 110, 459, 114.0, 351.90000000000015, 459.0, 459.0, 0.09552213460130123, 0.04150071906940214, 0.053586093303898366], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 18, 0, 0.0, 138.5555555555556, 111, 349, 113.5, 334.6, 349.0, 349.0, 0.09552010698251981, 0.07098711075556405, 0.047946616200210145], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 18, 0, 0.0, 261.22222222222223, 108, 892, 114.5, 883.0, 892.0, 892.0, 0.09541175472818252, 3.1399950505152234, 0.05527380191989653], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 18, 0, 0.0, 279.6666666666667, 110, 1247, 112.5, 1049.0000000000002, 1247.0, 1247.0, 0.09540568617889626, 9.56132473776687, 0.055177116681154194], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e57f7a87-3204-4d21-9a8b-829f3f84dd83", 3, 0, 0.0, 287.0, 208, 439, 214.0, 439.0, 439.0, 439.0, 0.14687163419171645, 0.06645558968961128, 0.09418526020757859], "isController": false}, {"data": ["goToProfile", 14, 2, 14.285714285714286, 219.35714285714283, 111, 330, 212.5, 318.5, 330.0, 330.0, 0.09083123556432149, 0.1784691855033348, 0.058708302785923754], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/ea46adf5-7964-4be0-afb7-64237fe86280", 3, 0, 0.0, 317.6666666666667, 211, 451, 291.0, 451.0, 451.0, 451.0, 0.027524450887204798, 0.027784284570710315, 0.017650770913995265], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 17, 0, 0.0, 113.70588235294116, 111, 116, 114.0, 116.0, 116.0, 116.0, 0.08729946798677156, 0.06487782728313785, 0.04382024076679744], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 17, 0, 0.0, 141.1764705882353, 111, 347, 114.0, 346.2, 347.0, 347.0, 0.08729946798677156, 0.031072352001725447, 0.04935669599757615], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 6, 0, 0.0, 903.3333333333334, 547, 1317, 893.5, 1317.0, 1317.0, 1317.0, 0.05235921914951175, 15.395348919654777, 0.02986111717120592], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 6, 0, 0.0, 1064.8333333333333, 769, 1755, 885.0, 1755.0, 1755.0, 1755.0, 0.05245534738553806, 47.19941378417248, 0.029864714380633487], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 6, 0, 0.0, 264.1666666666667, 111, 344, 336.5, 344.0, 344.0, 344.0, 0.05265282482405181, 0.09317081892693543, 0.029154444995349003], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 10, 0, 0.0, 115.4, 111, 125, 114.5, 124.2, 125.0, 125.0, 0.06094662294762247, 0.04529333990541084, 0.03059234784675581], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 10, 0, 0.0, 157.60000000000002, 109, 345, 113.0, 343.4, 345.0, 345.0, 0.06094773731525217, 0.025462345726039923, 0.03424739067499619], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 10, 0, 0.0, 269.9, 111, 1429, 114.0, 1320.0000000000005, 1429.0, 1429.0, 0.06094773731525217, 5.498872704936767, 0.03530683376504647], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5dae1b7b-2acd-4035-9548-ba8cc1e1bef0", 1, 0, 0.0, 213.0, 213, 213, 213.0, 213.0, 213.0, 213.0, 4.694835680751174, 1.4992297535211268, 2.80131308685446], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 10, 0, 0.0, 237.7, 111, 901, 113.5, 845.3000000000002, 901.0, 901.0, 0.06094848024964498, 1.8068724554009494, 0.03536678414486235], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 6, 0, 0.0, 151.0, 112, 340, 113.5, 340.0, 340.0, 340.0, 0.05275652862041678, 0.03920675613294645, 0.02962402730150356], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 17, 0, 0.0, 654.8235294117648, 110, 1655, 776.0, 1349.3999999999996, 1655.0, 1655.0, 0.0770733874660537, 40.80312417826168, 0.0414145488486596], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 17, 0, 0.0, 233.23529411764707, 110, 1682, 115.0, 613.199999999999, 1682.0, 1682.0, 0.08729857138455534, 4.6428166514964, 0.05088070457649922], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 17, 0, 0.0, 664.1176470588234, 111, 1679, 890.0, 1293.3999999999996, 1679.0, 1679.0, 0.07707373689746473, 13.33928199013456, 0.04149000393302745], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 17, 0, 0.0, 186.47058823529412, 110, 561, 114.0, 486.5999999999999, 561.0, 561.0, 0.08729946798677156, 1.5320835975853995, 0.05096648053478627], "isController": false}, {"data": ["deleteBooks", 14, 2, 14.285714285714286, 418.5, 114, 664, 470.0, 621.0, 664.0, 664.0, 0.08939346533768382, 0.01760931543761294, 0.06072220741199533], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/f28cbda8-30a4-4826-82b0-35d81a9b5fb8", 3, 0, 0.0, 288.3333333333333, 206, 438, 221.0, 438.0, 438.0, 438.0, 0.018621742746831198, 0.025671575694280642, 0.011941677477622873], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 10, 0, 0.0, 430.09999999999997, 224, 1542, 232.5, 1434.9000000000005, 1542.0, 1542.0, 0.06090430715260183, 7.371223314397169, 0.13541692043461312], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6214ef48-6eee-4a1f-b27b-183673caf8fe", 3, 0, 0.0, 569.3333333333334, 330, 917, 461.0, 917.0, 917.0, 917.0, 0.02483957772717864, 0.029359539950320843, 0.01592902608155661], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 21, 0, 0.0, 453.0, 168, 1157, 447.0, 902.6000000000003, 1138.8999999999996, 1157.0, 0.09642980140052808, 0.059232758868097805, 0.04360058403168408], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 17, 0, 0.0, 117.76470588235294, 111, 171, 114.0, 134.19999999999996, 171.0, 171.0, 0.07707198977209359, 0.05727713302398752, 0.038686526116070416], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 17, 0, 0.0, 195.88235294117644, 110, 349, 118.0, 345.8, 349.0, 349.0, 0.07707408633204423, 0.08871843646148335, 0.04014865664401293], "isController": false}, {"data": ["login", 21, 0, 0.0, 2040.5238095238099, 1271, 3327, 1925.0, 3009.6, 3296.2999999999997, 3327.0, 0.09277954255267448, 31.839484902338487, 0.1839411382834901], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 17, 0, 0.0, 131.64705882352942, 112, 334, 118.0, 173.19999999999987, 334.0, 334.0, 0.08437771435661992, 0.06830969257972454, 0.02999364065020474], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5159f7fe-bdd8-4c8b-860e-92f5e64482cc", 3, 0, 0.0, 412.33333333333337, 214, 744, 279.0, 744.0, 744.0, 744.0, 0.01526888506601248, 0.02104939070786551, 0.009791570175795763], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 17, 0, 0.0, 875.8235294117649, 223, 1796, 1105.0, 1776.8, 1796.0, 1796.0, 0.07703287491220517, 54.259805584033806, 0.1616548686476199], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=186b0aa5-ed58-44e2-b4a5-50d554d928e5", 1, 0, 0.0, 439.0, 439, 439, 439.0, 439.0, 439.0, 439.0, 2.277904328018223, 0.4115354498861048, 1.570508257403189], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=890137ed-21da-45c4-9bec-9ed698ac189e", 1, 0, 0.0, 502.0, 502, 502, 502.0, 502.0, 502.0, 502.0, 1.9920318725099602, 0.3598885707171315, 1.3734125996015936], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a3877572-591e-4839-8bf8-fba5fb50cf00", 3, 0, 0.0, 395.66666666666663, 213, 748, 226.0, 748.0, 748.0, 748.0, 0.05822416302765648, 0.037432526686074725, 0.03733776079573023], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 18, 0, 0.0, 464.94444444444446, 223, 1362, 342.0, 1164.9000000000003, 1362.0, 1362.0, 0.09534706331045004, 12.805598925226715, 0.21172717563458768], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 4, 40.0, 798.2, 111, 1870, 951.0, 1827.2000000000003, 1870.0, 1870.0, 0.0871763577717723, 62.58526937494552, 0.14104862261354723], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2158f1ee-be43-4815-9fde-58cf00521280", 3, 0, 0.0, 343.0, 205, 434, 390.0, 434.0, 434.0, 434.0, 0.04505248614636051, 0.028964407597350913, 0.028891079983180405], "isController": false}, {"data": ["register", 24, 9, 37.5, 739.4583333333333, 182, 1841, 702.5, 1608.5, 1815.25, 1841.0, 0.09831351360208425, 0.030578959064710774, 0.04435629226969035], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 17, 0, 0.0, 131.58823529411765, 113, 337, 117.0, 180.99999999999986, 337.0, 337.0, 0.07701786814540974, 0.0597941456792976, 0.027377445317313617], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 17, 0, 0.0, 383.0588235294117, 227, 1797, 231.0, 824.1999999999991, 1797.0, 1797.0, 0.0872479432580435, 6.267196986610006, 0.19490953960030177], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 17, 0, 0.0, 397.2352941176471, 228, 692, 454.0, 689.6, 692.0, 692.0, 0.09057102366567571, 0.14036739702873766, 0.20369635498247182], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f28cbda8-30a4-4826-82b0-35d81a9b5fb8", 1, 0, 0.0, 446.0, 446, 446, 446.0, 446.0, 446.0, 446.0, 2.242152466367713, 0.40507637331838564, 1.5458590246636772], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 13, 0, 0.0, 166.92307692307696, 112, 345, 115.0, 345.0, 345.0, 345.0, 0.0699394754539341, 0.05197650470746469, 0.03510633826496301], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 13, 0, 0.0, 183.76923076923077, 110, 340, 116.0, 338.8, 340.0, 340.0, 0.06993985172751434, 0.018714374388026297, 0.03988757168834802], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 13, 0, 0.0, 133.9230769230769, 111, 341, 115.0, 260.19999999999993, 341.0, 341.0, 0.06993985172751434, 0.0188509756609316, 0.04111698314449574], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 13, 0, 0.0, 202.30769230769232, 112, 339, 122.0, 338.6, 339.0, 339.0, 0.06993985172751434, 0.0188509756609316, 0.041185283780948385], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, 100.0, 114.5, 114, 115, 114.5, 115.0, 115.0, 115.0, 0.033342224593224855, 0.009833351393704988, 0.020610965007335287], "isController": false}, {"data": ["https://demoqa.com/books", 56, 0, 0.0, 1168.4821428571427, 875, 1883, 1012.0, 1676.3000000000002, 1713.6, 1883.0, 0.23767385205651545, 284.3405558597215, 0.46931301646315843], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=dc7d295d-ce10-4dbe-992c-16f57f476109", 1, 0, 0.0, 518.0, 518, 518, 518.0, 518.0, 518.0, 518.0, 1.9305019305019306, 0.3487723214285714, 1.3309905888030888], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 9, 37.5, 739.4583333333333, 182, 1841, 702.5, 1608.5, 1815.25, 1841.0, 0.09467530315821032, 0.029447347710830067, 0.04271483404208317], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 5, 0, 0.0, 123.6, 111, 165, 114.0, 165.0, 165.0, 165.0, 0.026722106129516705, 0.007202442667721299, 0.015735771480565014], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 5, 0, 0.0, 114.0, 111, 115, 115.0, 115.0, 115.0, 115.0, 0.02672196331608876, 0.007202404175039549, 0.015709591715122494], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ea46adf5-7964-4be0-afb7-64237fe86280", 1, 0, 0.0, 521.0, 521, 521, 521.0, 521.0, 521.0, 521.0, 1.9193857965451055, 0.3467640355086372, 1.3233265355086372], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 17, 0, 0.0, 126.23529411764706, 110, 340, 113.0, 160.79999999999984, 340.0, 340.0, 0.07865818392134181, 0.021200838635049162, 0.04624240890688259], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 17, 0, 0.0, 167.52941176470586, 110, 358, 114.0, 353.2, 358.0, 358.0, 0.07865818392134181, 0.021200838635049162, 0.04631922353961827], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 17, 0, 0.0, 127.05882352941175, 108, 337, 114.0, 162.59999999999985, 337.0, 337.0, 0.07865636422523481, 0.05845458317910517, 0.03948180782399482], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 5, 0, 0.0, 113.4, 111, 115, 114.0, 115.0, 115.0, 115.0, 0.02672182050418731, 0.007150174627096995, 0.015239788256294325], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 17, 0, 0.0, 207.41176470588235, 109, 354, 115.0, 346.0, 354.0, 354.0, 0.07865709209357419, 0.021046917220350906, 0.04485912283461652], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 5, 0, 0.0, 130.0, 112, 173, 115.0, 173.0, 173.0, 173.0, 0.02672196331608876, 0.019858802815960495, 0.013413172992646116], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 5, 0, 0.0, 115.8, 113, 119, 116.0, 119.0, 119.0, 119.0, 0.025841930082073968, 0.02034042543569494, 0.009185998583862232], "isController": false}, {"data": ["deleteAccount", 14, 2, 14.285714285714286, 462.14285714285717, 112, 748, 456.0, 746.0, 748.0, 748.0, 0.08900699976476721, 0.017185503302795457, 0.060571448779650455], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e57f7a87-3204-4d21-9a8b-829f3f84dd83", 1, 0, 0.0, 230.0, 230, 230, 230.0, 230.0, 230.0, 230.0, 4.3478260869565215, 0.7854959239130435, 2.9976222826086953], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 21, 0, 0.0, 998.3333333333334, 769, 2262, 871.0, 1280.6000000000001, 2164.5999999999985, 2262.0, 0.09302325581395349, 0.0481468023255814, 0.04278706395348837], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 5, 0, 0.0, 255.2, 224, 339, 231.0, 339.0, 339.0, 339.0, 0.026705549947390064, 0.041388386490730504, 0.06006140774300715], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=c4c501df-f4a0-4b9c-bd7a-0326c3ac6080", 1, 0, 0.0, 223.0, 223, 223, 223.0, 223.0, 223.0, 223.0, 4.484304932735426, 0.8101527466367713, 3.0917180493273544], "isController": false}, {"data": ["addBook", 58, 11, 18.96551724137931, 1171.6379310344828, 570, 4123, 938.0, 2230.9, 2324.899999999999, 4123.0, 0.2623188078062459, 76.77199464055539, 0.9543816498383122], "isController": true}, {"data": ["https://demoqa.com/books-0", 56, 0, 0.0, 203.2857142857143, 110, 524, 116.0, 460.0, 463.05, 524.0, 0.23847952270026956, 0.1772294109129933, 0.1152806286490561], "isController": false}, {"data": ["https://demoqa.com/books-3", 56, 0, 0.0, 782.4464285714286, 543, 1236, 708.5, 1115.0, 1206.3, 1236.0, 0.2384206336028338, 70.10358258933323, 0.1199088147514252], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6214ef48-6eee-4a1f-b27b-183673caf8fe", 1, 0, 0.0, 459.0, 459, 459, 459.0, 459.0, 459.0, 459.0, 2.1786492374727673, 0.3936036220043573, 1.502076525054466], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ea07c497-28d1-42d2-802b-45ba51e76a04", 1, 0, 0.0, 569.0, 569, 569, 569.0, 569.0, 569.0, 569.0, 1.757469244288225, 0.3175115333919157, 1.2116926625659052], "isController": false}, {"data": ["https://demoqa.com/books-1", 56, 0, 0.0, 172.23214285714286, 111, 482, 115.0, 340.8, 375.39999999999986, 482.0, 0.2388793147576228, 0.42270441244219975, 0.11617372924735953], "isController": false}, {"data": ["https://demoqa.com/books-2", 56, 0, 0.0, 940.3035714285718, 760, 1467, 877.5, 1229.6, 1357.3, 1467.0, 0.23818638084300964, 214.32052416953766, 0.11955839819658882], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 17, 0, 0.0, 116.47058823529413, 112, 124, 117.0, 121.6, 124.0, 124.0, 0.09077414325227735, 0.06781466756639862, 0.03226737123420797], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 172, 11, 6.395348837209302, 189.99418604651163, 110, 2584, 117.0, 272.70000000000005, 351.4, 1991.9700000000082, 0.7097202794317286, 1.5362255853129165, 0.34026100401693427], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 13, 0, 0.0, 133.9230769230769, 113, 347, 116.0, 256.5999999999999, 347.0, 347.0, 0.0717772035601493, 0.055585275803904675, 0.025514552828021817], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 18, 0, 0.0, 128.94444444444446, 113, 334, 117.0, 147.7000000000003, 334.0, 334.0, 0.09861716815322917, 0.08003014329622406, 0.03505532149196818], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 13, 0, 0.0, 388.92307692307696, 229, 686, 258.0, 685.6, 686.0, 686.0, 0.06989660678857351, 0.10832608884127555, 0.15719910686922345], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5159f7fe-bdd8-4c8b-860e-92f5e64482cc", 1, 0, 0.0, 481.0, 481, 481, 481.0, 481.0, 481.0, 481.0, 2.079002079002079, 0.37560096153846156, 1.4333744802494803], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 17, 0, 0.0, 337.17647058823525, 220, 695, 234.0, 510.1999999999998, 695.0, 695.0, 0.07861489798560885, 0.1218377374054309, 0.17680674810630584], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/c4c501df-f4a0-4b9c-bd7a-0326c3ac6080", 3, 0, 0.0, 314.0, 205, 495, 242.0, 495.0, 495.0, 495.0, 0.06922171716006369, 0.032087150141904525, 0.044390228777775216], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a3877572-591e-4839-8bf8-fba5fb50cf00", 1, 0, 0.0, 578.0, 578, 578, 578.0, 578.0, 578.0, 578.0, 1.7301038062283738, 0.3125675821799308, 1.1928254757785468], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 10, 0, 0.0, 116.5, 114, 119, 117.0, 118.9, 119.0, 119.0, 0.06092768493075569, 0.05051523877559724, 0.021657888002729563], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 17, 0, 0.0, 167.23529411764707, 112, 446, 117.0, 406.79999999999995, 446.0, 446.0, 0.07407375131263044, 0.057508429974161335, 0.026330903786911605], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/186b0aa5-ed58-44e2-b4a5-50d554d928e5", 3, 0, 0.0, 369.3333333333333, 232, 464, 412.0, 464.0, 464.0, 464.0, 0.049856247818789154, 0.041563102429661145, 0.031971617253585494], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2fc1dfb0-f656-481a-93de-30f8fe666f56", 1, 0, 0.0, 320.0, 320, 320, 320.0, 320.0, 320.0, 320.0, 3.125, 0.9979248046875, 1.8646240234375], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/890137ed-21da-45c4-9bec-9ed698ac189e", 3, 0, 0.0, 474.0, 307, 677, 438.0, 677.0, 677.0, 677.0, 0.03957418180379121, 0.025442385762528524, 0.02537797465933225], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2158f1ee-be43-4815-9fde-58cf00521280", 1, 0, 0.0, 664.0, 664, 664, 664.0, 664.0, 664.0, 664.0, 1.5060240963855422, 0.2720844314759036, 1.0383330195783131], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 17, 0, 0.0, 141.4705882352941, 110, 348, 115.0, 348.0, 348.0, 348.0, 0.09073683648688319, 0.06743235602199034, 0.045545638627205044], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 17, 0, 0.0, 180.0, 110, 348, 114.0, 344.0, 348.0, 348.0, 0.0907397424058842, 0.024279970135949486, 0.051750009340855836], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 17, 0, 0.0, 166.1764705882353, 108, 349, 114.0, 344.2, 349.0, 349.0, 0.09073925807312516, 0.02445706565252202, 0.053344759140645855], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 17, 0, 0.0, 200.41176470588235, 110, 450, 114.0, 369.19999999999993, 450.0, 450.0, 0.09062751557993613, 0.02442694755865466, 0.053367570209669424], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 9, 32.142857142857146, 0.6907137375287797], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 7.142857142857143, 0.15349194167306215], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 2, 7.142857142857143, 0.15349194167306215], "isController": false}, {"data": ["401/Unauthorized", 15, 53.57142857142857, 1.1511895625479662], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1303, 28, "401/Unauthorized", 15, "406/Not Acceptable", 9, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 4, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 2, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 2, 2, "401/Unauthorized", 2, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 24, 9, "406/Not Acceptable", 9, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 172, 11, "401/Unauthorized", 11, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
